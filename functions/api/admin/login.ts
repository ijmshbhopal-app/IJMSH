import { adminLoginSchema } from "../../../lib/validation";
import {
  checkRateLimit,
  constantTimeTokenEqual,
  createAdminSessionToken,
  enforceSameOrigin,
  errorResponse,
  hashClientIp,
  jsonResponse,
  type Env,
} from "../../_lib/helpers";

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const originError = enforceSameOrigin(request, env);
    if (originError) return originError;

    const expectedUser = env.ADMIN_USERNAME?.trim() || "";
    const expectedPass = env.ADMIN_PASSWORD?.replace(/\r?\n$/, "") || "";

    if (!expectedUser || !expectedPass) {
      return errorResponse(
        "ADMIN_NOT_CONFIGURED",
        "Admin credentials are not configured on the server. Set ADMIN_USERNAME and ADMIN_PASSWORD in Cloudflare Worker Variables & Secrets (or .dev.vars locally).",
        503
      );
    }

    if (env.DB) {
      try {
        const ipHash = await hashClientIp(request, env.IP_HASH_SALT);
        const rate = await checkRateLimit(env.DB, `admin-login:${ipHash}`, 10, 900);
        if (!rate.allowed) {
          return errorResponse(
            "RATE_LIMITED",
            "Too many failed login attempts. Please wait 15 minutes before trying again.",
            429
          );
        }
      } catch (err) {
        // Do not block admin login if D1 migrations (upload_rate) have not been applied yet
        console.warn("Admin login rate-limit check skipped:", err);
      }
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return errorResponse("INVALID_JSON", "Expected JSON credentials payload.", 400);
    }

    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse("VALIDATION_ERROR", "Please enter both username and password.", 400);
    }

    const userMatch = await constantTimeTokenEqual(parsed.data.username.trim(), expectedUser);
    const passMatch = await constantTimeTokenEqual(parsed.data.password, expectedPass);

    if (!userMatch || !passMatch) {
      return errorResponse("INVALID_CREDENTIALS", "Invalid admin username or password.", 401);
    }

    const session = await createAdminSessionToken(expectedUser, env);
    if (!session) {
      return errorResponse("SESSION_ERROR", "Unable to issue admin session token.", 500);
    }

    return jsonResponse({
      ok: true,
      token: session.token,
      username: expectedUser,
      expiresAt: session.expiresAt,
    });
  } catch (err) {
    console.error("POST /api/admin/login error:", err);
    return errorResponse("LOGIN_ERROR", "Unable to complete sign-in right now.", 500);
  }
};
