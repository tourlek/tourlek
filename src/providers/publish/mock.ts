import type { Channel, GeneratedContent, PublishResult } from "../../types";
import type { PublishAdapter } from "./types";

export class MockPublishAdapter implements PublishAdapter {
  constructor(public channel: Channel) {}

  async publish(_content: GeneratedContent): Promise<PublishResult> {
    return {
      channel: this.channel,
      status: "published",
      externalPostId: `mock-${crypto.randomUUID().slice(0, 8)}`,
    };
  }
}
