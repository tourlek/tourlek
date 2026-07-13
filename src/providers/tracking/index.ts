import { saveCommissionSnapshot } from "../../db/client";
import type { Env, Platform } from "../../types";
import { getAffiliateProvider } from "../affiliate";

export async function trackCommissions(env: Env, platforms: Platform[]): Promise<string[]> {
  const capturedAt = new Date().toISOString();
  const errors: string[] = [];

  for (const platform of platforms) {
    try {
      const provider = getAffiliateProvider(env, platform);
      const summary = await provider.getCommissionSummary();
      await saveCommissionSnapshot(env, { platform, ...summary }, capturedAt);
    } catch (err) {
      errors.push(`[${platform}] tracking failed: ${(err as Error).message}`);
    }
  }

  return errors;
}
