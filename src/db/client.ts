import type {
  AffiliateProduct,
  CommissionSnapshot,
  Env,
  PublishResult,
} from "../types";

function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID()}`;
}

export async function saveProduct(
  env: Env,
  product: AffiliateProduct,
  discoveredAt: string,
): Promise<void> {
  await env.DB.prepare(
    `INSERT OR REPLACE INTO products
      (id, platform, name, price, commission_rate, affiliate_link, image_url, discovered_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
  )
    .bind(
      product.id,
      product.platform,
      product.name,
      product.price,
      product.commissionRate,
      product.affiliateLink,
      product.imageUrl ?? null,
      discoveredAt,
    )
    .run();
}

export async function savePost(
  env: Env,
  productId: string,
  caption: string,
  result: PublishResult,
  createdAt: string,
): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO posts
      (id, product_id, channel, caption, external_post_id, status, error, created_at, posted_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`,
  )
    .bind(
      newId("post"),
      productId,
      result.channel,
      caption,
      result.externalPostId ?? null,
      result.status,
      result.error ?? null,
      createdAt,
      result.status === "published" ? createdAt : null,
    )
    .run();
}

export async function saveCommissionSnapshot(
  env: Env,
  snapshot: CommissionSnapshot,
  capturedAt: string,
): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO commission_snapshots (id, platform, clicks, orders, commission, captured_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6)`,
  )
    .bind(
      newId("snap"),
      snapshot.platform,
      snapshot.clicks,
      snapshot.orders,
      snapshot.commission,
      capturedAt,
    )
    .run();
}

export async function startRunLog(env: Env, startedAt: string): Promise<string> {
  const id = newId("run");
  await env.DB.prepare(
    `INSERT INTO run_logs (id, started_at, status) VALUES (?1, ?2, 'running')`,
  )
    .bind(id, startedAt)
    .run();
  return id;
}

export async function finishRunLog(
  env: Env,
  id: string,
  finishedAt: string,
  status: "success" | "partial_failure" | "failed",
  summary: string,
): Promise<void> {
  await env.DB.prepare(
    `UPDATE run_logs SET finished_at = ?1, status = ?2, summary = ?3 WHERE id = ?4`,
  )
    .bind(finishedAt, status, summary, id)
    .run();
}

export async function getRecentRunLogs(env: Env, limit = 20) {
  const { results } = await env.DB.prepare(
    `SELECT * FROM run_logs ORDER BY started_at DESC LIMIT ?1`,
  )
    .bind(limit)
    .all();
  return results;
}

export async function getRecentPosts(env: Env, limit = 20) {
  const { results } = await env.DB.prepare(
    `SELECT posts.*, products.name AS product_name, products.platform
     FROM posts
     JOIN products ON products.id = posts.product_id
     ORDER BY posts.created_at DESC LIMIT ?1`,
  )
    .bind(limit)
    .all();
  return results;
}

export async function getLatestCommissionSnapshots(env: Env) {
  const { results } = await env.DB.prepare(
    `SELECT * FROM commission_snapshots ORDER BY captured_at DESC LIMIT 10`,
  ).all();
  return results;
}
