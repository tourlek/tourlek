import type { Env, Platform } from "../../types";
import type { AffiliateProvider } from "./types";
import { MockAffiliateProvider } from "./mock";
import { createShopeeProvider } from "./shopee";
import { createTikTokProvider } from "./tiktok";

export function getAffiliateProvider(env: Env, platform: Platform): AffiliateProvider {
  if (env.FORCE_MOCK_MODE === "true") {
    return new MockAffiliateProvider(platform);
  }

  const real =
    platform === "shopee" ? createShopeeProvider(env) : createTikTokProvider(env);

  return real ?? new MockAffiliateProvider(platform);
}

export function getEnabledPlatforms(env: Env): Platform[] {
  switch (env.ENABLED_PLATFORMS) {
    case "shopee":
      return ["shopee"];
    case "tiktok":
      return ["tiktok"];
    default:
      return ["shopee", "tiktok"];
  }
}
