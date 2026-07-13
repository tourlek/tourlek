import type { AffiliateProduct, Platform } from "../../types";

export interface AffiliateProvider {
  platform: Platform;
  discoverTrendingProducts(limit: number): Promise<AffiliateProduct[]>;
  getCommissionSummary(): Promise<{ clicks: number; orders: number; commission: number }>;
}
