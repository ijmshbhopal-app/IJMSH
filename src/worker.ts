import { errorResponse, type Env } from "../functions/_lib/helpers";
import * as adminArticleById from "../functions/api/admin/articles/[id]";
import * as adminArticlePreview from "../functions/api/admin/articles/[id]/preview";
import * as adminArticlesIndex from "../functions/api/admin/articles/index";
import * as adminLogin from "../functions/api/admin/login";
import * as articlePdf from "../functions/api/articles/[id]/pdf";
import * as articlesIndex from "../functions/api/articles/index";
import * as contactHandler from "../functions/api/contact";

type PagesHandler = PagesFunction<Env>;
type PagesContext = Parameters<PagesHandler>[0];
type WorkerRequest = PagesContext["request"];

function decodeRouteParam(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function invokeHandler(
  handler: PagesHandler,
  request: WorkerRequest,
  env: Env,
  ctx: ExecutionContext,
  params: Record<string, string> = {}
): Response | Promise<Response> {
  const context: PagesContext = {
    request,
    env,
    params,
    data: {},
    functionPath: new URL(request.url).pathname,
    waitUntil: (promise) => ctx.waitUntil(promise),
    passThroughOnException: () => ctx.passThroughOnException(),
    next: () =>
      env.ASSETS
        ? env.ASSETS.fetch(request)
        : Promise.resolve(new Response("Not Found", { status: 404 })),
  };
  return handler(context);
}

function handleApiRequest(
  request: WorkerRequest,
  env: Env,
  ctx: ExecutionContext,
  path: string
): Response | Promise<Response> {
  const method = request.method.toUpperCase();

  if (path === "/api/articles") {
    if (method === "GET") return invokeHandler(articlesIndex.onRequestGet, request, env, ctx);
    if (method === "POST") return invokeHandler(articlesIndex.onRequestPost, request, env, ctx);
    return errorResponse("METHOD_NOT_ALLOWED", "Method not allowed.", 405);
  }

  const articlePdfId = path.match(/^\/api\/articles\/([^/]+)\/pdf$/)?.[1];
  if (articlePdfId) {
    if (method === "GET") {
      return invokeHandler(articlePdf.onRequestGet, request, env, ctx, {
        id: decodeRouteParam(articlePdfId),
      });
    }
    return errorResponse("METHOD_NOT_ALLOWED", "Method not allowed.", 405);
  }

  if (path === "/api/contact") {
    if (method === "POST") return invokeHandler(contactHandler.onRequestPost, request, env, ctx);
    return errorResponse("METHOD_NOT_ALLOWED", "Method not allowed.", 405);
  }

  if (path === "/api/admin/login") {
    if (method === "POST") return invokeHandler(adminLogin.onRequestPost, request, env, ctx);
    return errorResponse("METHOD_NOT_ALLOWED", "Method not allowed.", 405);
  }

  if (path === "/api/admin/articles") {
    if (method === "GET") {
      return invokeHandler(adminArticlesIndex.onRequestGet, request, env, ctx);
    }
    return errorResponse("METHOD_NOT_ALLOWED", "Method not allowed.", 405);
  }

  const adminPreviewId = path.match(/^\/api\/admin\/articles\/([^/]+)\/preview$/)?.[1];
  if (adminPreviewId) {
    if (method === "GET") {
      return invokeHandler(adminArticlePreview.onRequestGet, request, env, ctx, {
        id: decodeRouteParam(adminPreviewId),
      });
    }
    return errorResponse("METHOD_NOT_ALLOWED", "Method not allowed.", 405);
  }

  const adminArticleId = path.match(/^\/api\/admin\/articles\/([^/]+)$/)?.[1];
  if (adminArticleId) {
    const id = decodeRouteParam(adminArticleId);
    if (method === "PATCH") {
      return invokeHandler(adminArticleById.onRequestPatch, request, env, ctx, { id });
    }
    if (method === "DELETE") {
      return invokeHandler(adminArticleById.onRequestDelete, request, env, ctx, { id });
    }
    return errorResponse("METHOD_NOT_ALLOWED", "Method not allowed.", 405);
  }

  if (path === "/api/pdfs" || path.startsWith("/api/pdfs/")) {
    return errorResponse("GONE", "Use /api/articles instead.", 410);
  }

  if (path === "/api/admin/pdfs" || path.startsWith("/api/admin/pdfs/")) {
    return errorResponse("GONE", "Use /api/admin/articles instead.", 410);
  }

  return errorResponse("NOT_FOUND", "API endpoint not found.", 404);
}

async function serveStaticOrNotFound(
  request: WorkerRequest,
  env: Env,
  origin: string
): Promise<Response> {
  if (!env.ASSETS) {
    return new Response("Static assets binding is not configured.", { status: 500 });
  }

  const assetResponse = await env.ASSETS.fetch(request);
  if (assetResponse.status !== 404) {
    return assetResponse;
  }

  for (const fallbackPath of ["/404.html", "/404/"]) {
    const notFoundResp = await env.ASSETS.fetch(new URL(fallbackPath, origin).toString());
    if (notFoundResp.ok) {
      const headers = new Headers(notFoundResp.headers);
      headers.set("Content-Type", "text/html; charset=utf-8");
      return new Response(notFoundResp.body, { status: 404, headers });
    }
  }

  return assetResponse;
}

const worker: ExportedHandler<Env> = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const rawPath = url.pathname;
    const path = rawPath.length > 1 && rawPath.endsWith("/") ? rawPath.slice(0, -1) : rawPath;

    if (path === "/api" || path.startsWith("/api/")) {
      try {
        return await handleApiRequest(request, env, ctx, path);
      } catch (err) {
        console.error("Unhandled API Worker error:", err);
        return errorResponse("INTERNAL_ERROR", "An unexpected server error occurred.", 500);
      }
    }

    return serveStaticOrNotFound(request, env, url.origin);
  },
};

export default worker;
