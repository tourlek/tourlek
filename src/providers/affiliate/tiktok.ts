import type { AffiliateProduct, Env } from "../../types";
import type { AffiliateProvider } from "./types";

/**
 * TikTok Shop affiliate product discovery.
 *
 * UNIMPLEMENTED ON PURPOSE. Unlike Shopee, TikTok Shop's affiliate/creator
 * marketplace is not exposed through one stable, well-documented public
 * discovery endpoint at the time of writing -- access, auth flow, and the
 * exact API surface depend on your TikTok Shop Partner Center approval and
 * region. Do not trust a fabricated endpoint here.
 *
 * Once you have Partner Center access:
 *   1. Confirm the current app auth flow (TikTok Shop uses an OAuth-style
 *      access/refresh token pair, plus HMAC-SHA256 request signing over
 *      sorted query params) in the official docs at partner.tiktokshop.com.
 *   2. Identify the specific endpoint for creator/affiliate product
 *      discovery (this may be the "Product" or "Marketplace" API,
 *      depending on whether you're integrating as a seller or a creator).
 *   3. Implement `sign()` and `discoverTrendingProducts()` below following
 *      the same shape as ShopeeAffiliateProvider.
 */
export class TikTokAffiliateProvider implements AffiliateProvider {
  platform = "tiktok" as const;

  // Credentials aren't read yet -- kept as constructor params so the
  // factory/interface shape is already correct once this is implemented.
  constructor(_appKey: string, _appSecret: string, _accessToken: string) {}

  async discoverTrendingProducts(_limit: number): Promise<AffiliateProduct[]> {
    throw new Error(
      "TikTokAffiliateProvider.discoverTrendingProducts is not implemented yet -- " +
        "confirm the correct API against partner.tiktokshop.com docs first.",
    );
  }

  async getCommissionSummary(): Promise<{ clicks: number; orders: number; commission: number }> {
    throw new Error("TikTokAffiliateProvider.getCommissionSummary is not implemented yet");
  }
}

export function createTikTokProvider(env: Env): AffiliateProvider | null {
  if (!env.TIKTOK_APP_KEY || !env.TIKTOK_APP_SECRET || !env.TIKTOK_ACCESS_TOKEN) return null;
  return new TikTokAffiliateProvider(env.TIKTOK_APP_KEY, env.TIKTOK_APP_SECRET, env.TIKTOK_ACCESS_TOKEN);
}
