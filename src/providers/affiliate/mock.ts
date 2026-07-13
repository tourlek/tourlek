import type { AffiliateProduct, Platform } from "../../types";
import type { AffiliateProvider } from "./types";

const SAMPLE_NAMES = [
  "Wireless Earbuds Pro",
  "Portable Mini Fan",
  "Skincare Serum Set",
  "LED Desk Lamp",
  "Compact Travel Backpack",
  "Bluetooth Speaker Mini",
];

// Deterministic-ish mock so local/dev runs are inspectable without real
// affiliate accounts. Swap this out once real API credentials exist.
export class MockAffiliateProvider implements AffiliateProvider {
  constructor(public platform: Platform) {}

  async discoverTrendingProducts(limit: number): Promise<AffiliateProduct[]> {
    return Array.from({ length: limit }, (_, i) => {
      const name = SAMPLE_NAMES[(i + this.platform.length) % SAMPLE_NAMES.length];
      return {
        id: `${this.platform}-mock-${i}-${crypto.randomUUID().slice(0, 8)}`,
        platform: this.platform,
        name: `${name} (mock)`,
        price: 199 + i * 50,
        commissionRate: 0.08 + i * 0.01,
        affiliateLink: `https://example.com/${this.platform}/mock-product-${i}`,
        imageUrl: undefined,
      };
    });
  }

  async getCommissionSummary() {
    return {
      clicks: Math.floor(Math.random() * 100),
      orders: Math.floor(Math.random() * 10),
      commission: Math.round(Math.random() * 500 * 100) / 100,
    };
  }
}
