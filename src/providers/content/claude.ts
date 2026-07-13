import Anthropic from "@anthropic-ai/sdk";
import type { AffiliateProduct, GeneratedContent } from "../../types";

const SYSTEM_PROMPT = `You write short, high-converting Thai-language social media captions
for affiliate marketing posts (Facebook/Instagram/TikTok). Keep captions under 150 words,
use an enthusiastic but not spammy tone, include a clear call-to-action, and never make
false claims about the product. Respond with strict JSON only: {"caption": string, "hashtags": string[]}.
Hashtags should be lowercase, no spaces, 5-8 items, relevant to the product and to Shopee/TikTok shopping.`;

export async function generateContent(
  apiKey: string,
  product: AffiliateProduct,
): Promise<GeneratedContent> {
  const client = new Anthropic({ apiKey });

  const message = await client.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 512,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Product: ${product.name}
Platform: ${product.platform}
Price: ${product.price}
Affiliate link: ${product.affiliateLink}`,
      },
    ],
  });

  const text = message.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("");

  const parsed = JSON.parse(text) as { caption: string; hashtags: string[] };
  return { caption: parsed.caption, hashtags: parsed.hashtags };
}

export function mockGenerateContent(product: AffiliateProduct): GeneratedContent {
  return {
    caption: `[mock] เช็คราคา ${product.name} ลิงก์ affiliate: ${product.affiliateLink}`,
    hashtags: ["ของมันต้องมี", product.platform, "affiliate"],
  };
}
