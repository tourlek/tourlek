import { finishRunLog, savePost, saveProduct, startRunLog } from "./db/client";
import { generateContent, mockGenerateContent } from "./providers/content/claude";
import { getAffiliateProvider, getEnabledPlatforms } from "./providers/affiliate";
import { getPublishAdapters } from "./providers/publish";
import { trackCommissions } from "./providers/tracking";
import type { Env } from "./types";

export async function runLoop(env: Env): Promise<{ runId: string; summary: string }> {
  const startedAt = new Date().toISOString();
  const runId = await startRunLog(env, startedAt);
  const errors: string[] = [];
  let postsPublished = 0;

  const platforms = getEnabledPlatforms(env);
  const productsPerRun = Number.parseInt(env.PRODUCTS_PER_RUN, 10) || 3;
  const publishAdapters = getPublishAdapters(env);

  for (const platform of platforms) {
    try {
      const provider = getAffiliateProvider(env, platform);
      const products = await provider.discoverTrendingProducts(productsPerRun);

      for (const product of products) {
        await saveProduct(env, product, startedAt);

        let content;
        try {
          content = env.ANTHROPIC_API_KEY
            ? await generateContent(env.ANTHROPIC_API_KEY, product)
            : mockGenerateContent(product);
        } catch (err) {
          errors.push(`[${platform}] content generation failed for ${product.id}: ${(err as Error).message}`);
          content = mockGenerateContent(product);
        }

        for (const adapter of publishAdapters) {
          const result = await adapter.publish(content, product.imageUrl);
          await savePost(env, product.id, content.caption, result, new Date().toISOString());
          if (result.status === "published") {
            postsPublished += 1;
          } else {
            errors.push(`[${platform}/${adapter.channel}] publish failed for ${product.id}: ${result.error}`);
          }
        }
      }
    } catch (err) {
      errors.push(`[${platform}] discovery failed: ${(err as Error).message}`);
    }
  }

  const trackingErrors = await trackCommissions(env, platforms);
  errors.push(...trackingErrors);

  const status = errors.length === 0 ? "success" : postsPublished > 0 ? "partial_failure" : "failed";
  const summary = JSON.stringify({ postsPublished, errors }, null, 2);
  await finishRunLog(env, runId, new Date().toISOString(), status, summary);

  return { runId, summary };
}
