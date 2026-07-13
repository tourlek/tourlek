import type { GeneratedContent, PublishResult } from "../../types";
import type { PublishAdapter } from "./types";

/**
 * TikTok's Content Posting API (developers.tiktok.com) publishes video or
 * photo-carousel posts via a multi-step init/upload flow using an OAuth
 * access token scoped with `video.publish` (video) or the photo posting
 * scope. It does NOT accept a simple caption+image_url in one call the way
 * Facebook/Instagram do, and the account must go through TikTok's content
 * posting audit before public (non-draft) posts are allowed.
 *
 * This adapter is intentionally left unimplemented -- confirm the current
 * init/upload/status-check flow against the official docs once you have a
 * TikTok developer app and the right scopes approved, then implement it
 * following the same PublishAdapter shape as FacebookPagePublishAdapter.
 */
export class TikTokPublishAdapter implements PublishAdapter {
  channel = "tiktok" as const;

  // Token isn't read yet -- kept as a constructor param so the
  // factory/interface shape is already correct once this is implemented.
  constructor(_accessToken: string) {}

  async publish(_content: GeneratedContent, _imageUrl?: string): Promise<PublishResult> {
    return {
      channel: this.channel,
      status: "failed",
      error: "TikTokPublishAdapter is not implemented yet -- see comment in src/providers/publish/tiktok.ts",
    };
  }
}
