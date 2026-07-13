import type { Channel, Env } from "../../types";
import type { PublishAdapter } from "./types";
import { MockPublishAdapter } from "./mock";
import { FacebookPagePublishAdapter, InstagramPublishAdapter } from "./facebook";
import { TikTokPublishAdapter } from "./tiktok";

export function getPublishAdapters(env: Env): PublishAdapter[] {
  if (env.FORCE_MOCK_MODE === "true") {
    return (["facebook", "instagram", "tiktok"] as Channel[]).map((c) => new MockPublishAdapter(c));
  }

  const adapters: PublishAdapter[] = [];

  if (env.FACEBOOK_PAGE_ID && env.FACEBOOK_PAGE_ACCESS_TOKEN) {
    adapters.push(new FacebookPagePublishAdapter(env.FACEBOOK_PAGE_ID, env.FACEBOOK_PAGE_ACCESS_TOKEN));
  }
  if (env.INSTAGRAM_BUSINESS_ACCOUNT_ID && env.FACEBOOK_PAGE_ACCESS_TOKEN) {
    adapters.push(
      new InstagramPublishAdapter(env.INSTAGRAM_BUSINESS_ACCOUNT_ID, env.FACEBOOK_PAGE_ACCESS_TOKEN),
    );
  }
  if (env.TIKTOK_ACCESS_TOKEN) {
    adapters.push(new TikTokPublishAdapter(env.TIKTOK_ACCESS_TOKEN));
  }

  return adapters.length > 0 ? adapters : (["facebook"] as Channel[]).map((c) => new MockPublishAdapter(c));
}
