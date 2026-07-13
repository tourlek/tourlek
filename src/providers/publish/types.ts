import type { Channel, GeneratedContent, PublishResult } from "../../types";

export interface PublishAdapter {
  channel: Channel;
  publish(content: GeneratedContent, imageUrl?: string): Promise<PublishResult>;
}
