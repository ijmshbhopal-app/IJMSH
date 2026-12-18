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
  const originError = enforceSameOrigin(request, env);
  if (originError) return originError;

  if (!env.ADMIN_USERNAME || !env.ADMIN_PASSWORD) {
    return errorResponse(
      "ADMIN_NOT_CONFIGURED",
      "Admin username and password are not configured on the server.",
      503
    );
  }

  const ipHash = await hashClientIp(request, env.IP_HASH_SALT);
  const rate = await checkRateLimit(env.DB, `admin-login:${ipHash}`, 10, 900);
  if (!rate.allowed) {
    return errorResponse(
      "RATE_LIMITED",
      "Too many failed login attempts. Please wait 15 minutes before trying again.",
      429
    );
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

  const userMatch = await constantTimeTokenEqual(
    parsed.data.username,
    env.ADMIN_USERNAME.trim()
  );
  const passMatch = await constantTimeTokenEqual(parsed.data.password, env.ADMIN_PASSWORD);

  if (!userMatch || !passMatch) {
    return errorResponse("INVALID_CREDENTIALS", "Invalid admin username or password.", 401);
  }

  const session = await createAdminSessionToken(env.ADMIN_USERNAME.trim(), env);
  if (!session) {
    return errorResponse("SESSION_ERROR", "Unable to issue admin session token.", 500);
  }

  return jsonResponse({
    ok: true,
    token: session.token,
    username: env.ADMIN_USERNAME.trim(),
    expiresAt: session.expiresAt,
  });
};
