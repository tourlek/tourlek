import { getLatestCommissionSnapshots, getRecentPosts, getRecentRunLogs } from "../db/client";
import type { Env } from "../types";

export async function handleStatus(env: Env): Promise<Response> {
  const [runs, posts, commissions] = await Promise.all([
    getRecentRunLogs(env),
    getRecentPosts(env),
    getLatestCommissionSnapshots(env),
  ]);

  return Response.json({ runs, posts, commissions });
}
