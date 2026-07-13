import type { AffiliateProduct, Env } from "../../types";
import type { AffiliateProvider } from "./types";

/**
 * Shopee Affiliate Open API client (GraphQL, https://open-api.affiliate.shopee.com/graphql).
 *
 * NOT VERIFIED against a live account — Shopee gates the Open API behind
 * Affiliate Program approval, and both the exact GraphQL schema and the
 * signing scheme have changed over time. Before relying on this in
 * production:
 *   1. Confirm the current signing algorithm and header format in the
 *      official docs (Affiliate Center -> Open API / Developer docs).
 *   2. Use the GraphQL playground Shopee provides to confirm field names
 *      for `productOfferV2` (or whatever the current query is called).
 * The shape below reflects the documented pattern as of this writing:
 * Authorization: SHA256 Credential=<AppId>, Timestamp=<ts>, Signature=<sig>
 * where sig = hex(sha256(`${appId}${ts}${payload}${secret}`)).
 */
export class ShopeeAffiliateProvider implements AffiliateProvider {
  platform = "shopee" as const;

  constructor(private readonly appId: string, private readonly appSecret: string) {}

  private async sign(payload: string, timestamp: number): Promise<string> {
    const data = `${this.appId}${timestamp}${payload}${this.appSecret}`;
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(data));
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  private async request<T>(query: string, variables: Record<string, unknown>): Promise<T> {
    const payload = JSON.stringify({ query, variables });
    const timestamp = Math.floor(Date.now() / 1000);
    const signature = await this.sign(payload, timestamp);

    const res = await fetch("https://open-api.affiliate.shopee.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `SHA256 Credential=${this.appId}, Timestamp=${timestamp}, Signature=${signature}`,
      },
      body: payload,
    });

    if (!res.ok) {
      throw new Error(`Shopee Affiliate API error: ${res.status} ${await res.text()}`);
    }
    const json = (await res.json()) as { data?: T; errors?: unknown[] };
    if (json.errors?.length) {
      throw new Error(`Shopee Affiliate API returned errors: ${JSON.stringify(json.errors)}`);
    }
    return json.data as T;
  }

  async discoverTrendingProducts(limit: number): Promise<AffiliateProduct[]> {
    const query = `
      query ProductOffers($page: Int!, $limit: Int!) {
        productOfferV2(page: $page, limit: $limit, sortType: 2) {
          nodes {
            itemId
            productName
            price
            commissionRate
            offerLink
            imageUrl
          }
        }
      }
    `;

    const data = await this.request<{
      productOfferV2: {
        nodes: Array<{
          itemId: string;
          productName: string;
          price: string;
          commissionRate: string;
          offerLink: string;
          imageUrl: string;
        }>;
      };
    }>(query, { page: 1, limit });

    return data.productOfferV2.nodes.map((node) => ({
      id: `shopee-${node.itemId}`,
      platform: "shopee" as const,
      name: node.productName,
      price: Number(node.price),
      commissionRate: Number(node.commissionRate),
      affiliateLink: node.offerLink,
      imageUrl: node.imageUrl,
    }));
  }

  async getCommissionSummary(): Promise<{ clicks: number; orders: number; commission: number }> {
    // TODO: wire up to Shopee's conversion/report GraphQL query
    // (e.g. `conversionReport`) once field names are confirmed.
    throw new Error("ShopeeAffiliateProvider.getCommissionSummary is not implemented yet");
  }
}

export function createShopeeProvider(env: Env): AffiliateProvider | null {
  if (!env.SHOPEE_APP_ID || !env.SHOPEE_APP_SECRET) return null;
  return new ShopeeAffiliateProvider(env.SHOPEE_APP_ID, env.SHOPEE_APP_SECRET);
}
