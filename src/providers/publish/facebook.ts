import type { GeneratedContent, PublishResult } from "../../types";
import type { PublishAdapter } from "./types";

const GRAPH_API_VERSION = "v21.0";

function formatCaption(content: GeneratedContent): string {
  return `${content.caption}\n\n${content.hashtags.map((h) => `#${h}`).join(" ")}`;
}

/** Posts to a Facebook Page's feed via the Graph API. Requires a Page with a
 * long-lived Page Access Token that has the `pages_manage_posts` permission
 * (create the app + get the token via developers.facebook.com). */
export class FacebookPagePublishAdapter implements PublishAdapter {
  channel = "facebook" as const;

  constructor(private readonly pageId: string, private readonly pageAccessToken: string) {}

  async publish(content: GeneratedContent, imageUrl?: string): Promise<PublishResult> {
    const message = formatCaption(content);
    const endpoint = imageUrl ? "photos" : "feed";
    const body = new URLSearchParams({
      access_token: this.pageAccessToken,
      message,
      ...(imageUrl ? { url: imageUrl } : {}),
    });

    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_API_VERSION}/${this.pageId}/${endpoint}`,
      { method: "POST", body },
    );
    const json = (await res.json()) as { id?: string; post_id?: string; error?: { message: string } };

    if (!res.ok || json.error) {
      return { channel: this.channel, status: "failed", error: json.error?.message ?? `HTTP ${res.status}` };
    }
    return { channel: this.channel, status: "published", externalPostId: json.post_id ?? json.id };
  }
}

/** Posts to an Instagram Business/Creator account via the Graph API.
 * Instagram requires a two-step publish: create a media container, then
 * publish it. An image URL is REQUIRED (Instagram does not accept raw
 * uploads through this endpoint, only publicly reachable URLs). */
export class InstagramPublishAdapter implements PublishAdapter {
  channel = "instagram" as const;

  constructor(private readonly igUserId: string, private readonly accessToken: string) {}

  async publish(content: GeneratedContent, imageUrl?: string): Promise<PublishResult> {
    if (!imageUrl) {
      return { channel: this.channel, status: "failed", error: "Instagram posts require an imageUrl" };
    }

    const caption = formatCaption(content);
    const createRes = await fetch(
      `https://graph.facebook.com/${GRAPH_API_VERSION}/${this.igUserId}/media`,
      {
        method: "POST",
        body: new URLSearchParams({ image_url: imageUrl, caption, access_token: this.accessToken }),
      },
    );
    const createJson = (await createRes.json()) as { id?: string; error?: { message: string } };
    if (!createRes.ok || createJson.error || !createJson.id) {
      return { channel: this.channel, status: "failed", error: createJson.error?.message ?? `HTTP ${createRes.status}` };
    }

    const publishRes = await fetch(
      `https://graph.facebook.com/${GRAPH_API_VERSION}/${this.igUserId}/media_publish`,
      {
        method: "POST",
        body: new URLSearchParams({ creation_id: createJson.id, access_token: this.accessToken }),
      },
    );
    const publishJson = (await publishRes.json()) as { id?: string; error?: { message: string } };
    if (!publishRes.ok || publishJson.error) {
      return { channel: this.channel, status: "failed", error: publishJson.error?.message ?? `HTTP ${publishRes.status}` };
    }
    return { channel: this.channel, status: "published", externalPostId: publishJson.id };
  }
}
