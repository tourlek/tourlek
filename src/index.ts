import { runLoop } from "./orchestrator";
import { handleStatus } from "./routes/status";
import type { Env } from "./types";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/status" && request.method === "GET") {
      return handleStatus(env);
    }

    if (url.pathname === "/run" && request.method === "POST") {
      const result = await runLoop(env);
      return Response.json(result);
    }

    return new Response("tourlek affiliate bot -- POST /run to trigger a loop, GET /status for history", {
      status: 200,
    });
  },

  async scheduled(_controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(runLoop(env));
  },
} satisfies ExportedHandler<Env>;
