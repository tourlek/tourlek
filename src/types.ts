export type Platform = "shopee" | "tiktok";
export type Channel = "facebook" | "instagram" | "tiktok";

export interface Env {
  DB: D1Database;

  FORCE_MOCK_MODE: string;
  ENABLED_PLATFORMS: string;
  PRODUCTS_PER_RUN: string;

  ANTHROPIC_API_KEY?: string;
  SHOPEE_APP_ID?: string;
  SHOPEE_APP_SECRET?: string;
  TIKTOK_APP_KEY?: string;
  TIKTOK_APP_SECRET?: string;
  TIKTOK_ACCESS_TOKEN?: string;
  FACEBOOK_PAGE_ID?: string;
  FACEBOOK_PAGE_ACCESS_TOKEN?: string;
  INSTAGRAM_BUSINESS_ACCOUNT_ID?: string;
}

export interface AffiliateProduct {
  id: string;
  platform: Platform;
  name: string;
  price: number;
  commissionRate: number;
  affiliateLink: string;
  imageUrl?: string;
}

export interface GeneratedContent {
  caption: string;
  hashtags: string[];
}

export interface PublishResult {
  channel: Channel;
  status: "published" | "failed";
  externalPostId?: string;
  error?: string;
}

export interface CommissionSnapshot {
  platform: Platform;
  clicks: number;
  orders: number;
  commission: number;
}
