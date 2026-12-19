export interface Env {
  DB: D1Database;
  ASSETS?: Fetcher;
  TURNSTILE_SECRET?: string;
  ADMIN_TOKEN?: string;
  ADMIN_USERNAME?: string;
  ADMIN_PASSWORD?: string;
  ADMIN_SESSION_SECRET?: string;
  IP_HASH_SALT?: string;
  ENVIRONMENT?: string;
  SITE_URL?: string;
}

export function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

export function errorResponse(
  code: string,
  message: string,
  status = 400,
  details?: unknown
): Response {
  return jsonResponse(
    {
      ok: false,
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    },
    status
  );
}

/**
 * Enforces strict same-origin check on state-changing requests.
 */
export function enforceSameOrigin(request: Request, env: Env): Response | null {
  const origin = request.headers.get("Origin");
  if (!origin) return null;

  const requestUrl = new URL(request.url);
  const allowedOrigins = new Set<string>([requestUrl.origin]);
  if (env.SITE_URL) {
    try {
      const siteUrl = new URL(env.SITE_URL);
      allowedOrigins.add(siteUrl.origin);
      const altHost = siteUrl.hostname.startsWith("www.")
        ? siteUrl.hostname.slice(4)
        : `www.${siteUrl.hostname}`;
      allowedOrigins.add(`${siteUrl.protocol}//${altHost}${siteUrl.port ? `:${siteUrl.port}` : ""}`);
    } catch {
      // Ignore malformed SITE_URL
    }
  }

  let sameHost = false;
  try {
    sameHost = new URL(origin).hostname === requestUrl.hostname;
  } catch {
    sameHost = false;
  }

  if (!allowedOrigins.has(origin) && !sameHost) {
    return errorResponse("FORBIDDEN_ORIGIN", "Cross-origin request denied.", 403);
  }
  return null;
}

/**
 * Constant-time string comparison using fixed-length HMAC digests so length differences never leak.
 */
export async function constantTimeTokenEqual(a: string, b: string): Promise<boolean> {
  if (!a || !b) return false;
  const encoder = new TextEncoder();
  const generated = await crypto.subtle.generateKey(
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const key = "privateKey" in generated ? generated.privateKey : generated;
  const sigA = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(a)));
  const sigB = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(b)));

  let diff = 0;
  for (let i = 0; i < sigA.length; i++) {
    diff |= (sigA[i] ?? 0) ^ (sigB[i] ?? 0);
  }
  return diff === 0;
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i] ?? 0);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlDecode(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (str.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getSessionSigningKey(env: Env): Promise<CryptoKey | null> {
  const secret = (env.ADMIN_SESSION_SECRET || env.ADMIN_PASSWORD || env.ADMIN_TOKEN)
    ?.replace(/\r?\n$/, "")
    .trim();
  if (!secret) return null;
  const keyMaterial = new TextEncoder().encode(`ijmsh-admin-session:${secret}`);
  return crypto.subtle.importKey(
    "raw",
    keyMaterial,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function createAdminSessionToken(
  username: string,
  env: Env,
  ttlSeconds = 8 * 3600
): Promise<{ token: string; expiresAt: string } | null> {
  const key = await getSessionSigningKey(env);
  if (!key) return null;

  const now = Math.floor(Date.now() / 1000);
  const exp = now + ttlSeconds;
  const payloadBytes = new TextEncoder().encode(
    JSON.stringify({ sub: username, iat: now, exp })
  );
  const payloadB64 = base64UrlEncode(payloadBytes);
  const sig = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payloadB64))
  );
  return {
    token: `${payloadB64}.${base64UrlEncode(sig)}`,
    expiresAt: new Date(exp * 1000).toISOString(),
  };
}

export async function verifyAdminSessionToken(token: string, env: Env): Promise<boolean> {
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  const key = await getSessionSigningKey(env);
  if (!key) return false;

  try {
    const sigBytes = base64UrlDecode(sigB64);
    const validSig = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes,
      new TextEncoder().encode(payloadB64)
    );
    if (!validSig) return false;

    const payloadJson = new TextDecoder().decode(base64UrlDecode(payloadB64));
    const payload = JSON.parse(payloadJson) as { sub?: string; exp?: number };
    const now = Math.floor(Date.now() / 1000);
    if (!payload.exp || payload.exp <= now) return false;
    const expectedUser = env.ADMIN_USERNAME?.trim();
    if (expectedUser && payload.sub !== expectedUser) return false;
    return true;
  } catch {
    return false;
  }
}

export async function requireAdmin(request: Request, env: Env): Promise<Response | null> {
  const hasPasswordAuth = Boolean(
    env.ADMIN_USERNAME?.trim() && env.ADMIN_PASSWORD?.replace(/\r?\n$/, "")
  );
  const hasTokenAuth = Boolean(env.ADMIN_TOKEN);

  if (!hasPasswordAuth && !hasTokenAuth) {
    return errorResponse(
      "ADMIN_NOT_CONFIGURED",
      "Admin credentials (ADMIN_USERNAME / ADMIN_PASSWORD) are not configured on the server.",
      503
    );
  }

  const authHeader = request.headers.get("Authorization") || "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match || !match[1]) {
    return errorResponse("UNAUTHORIZED", "Missing Bearer authorization token.", 401);
  }

  const presented = match[1].trim();

  if (await verifyAdminSessionToken(presented, env)) {
    return null;
  }

  if (env.ADMIN_TOKEN && (await constantTimeTokenEqual(presented, env.ADMIN_TOKEN.trim()))) {
    return null;
  }

  return errorResponse("UNAUTHORIZED", "Session expired or invalid admin credentials.", 401);
}

export async function verifyTurnstileToken(
  token: string,
  secret: string | undefined,
  remoteIp: string | null,
  environment?: string
): Promise<{ ok: boolean; error?: string }> {
  if (!secret) {
    if (environment === "development" || token === "dev-local-bypass") {
      return { ok: true };
    }
    return { ok: false, error: "Turnstile verification is not configured on the server." };
  }

  if (!token || token === "dev-local-bypass") {
    return { ok: false, error: "Please complete the human verification widget." };
  }

  const formData = new FormData();
  formData.append("secret", secret);
  formData.append("response", token);
  if (remoteIp) {
    formData.append("remoteip", remoteIp);
  }

  const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: formData,
  });

  if (!verifyRes.ok) {
    return { ok: false, error: "Failed to verify Turnstile challenge." };
  }

  const outcome = (await verifyRes.json()) as { success?: boolean };
  if (!outcome.success) {
    return { ok: false, error: "Turnstile verification failed. Please try again." };
  }

  return { ok: true };
}

export async function hashClientIp(request: Request, salt: string | undefined): Promise<string> {
  const ip =
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "127.0.0.1";
  const data = new TextEncoder().encode(`${salt || "ijmsh-rate-salt"}:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Enforces max `limit` requests per `windowSeconds` per hashed IP using D1 `upload_rate`.
 */
export async function checkRateLimit(
  db: D1Database,
  ipHash: string,
  limit = 5,
  windowSeconds = 3600
): Promise<{ allowed: boolean; retryAfterSeconds?: number }> {
  const now = Math.floor(Date.now() / 1000);
  const existing = await db
    .prepare("SELECT window_start, count FROM upload_rate WHERE ip_hash = ?")
    .bind(ipHash)
    .first<{ window_start: number; count: number }>();

  if (!existing || now - existing.window_start >= windowSeconds) {
    await db
      .prepare(
        "INSERT INTO upload_rate (ip_hash, window_start, count) VALUES (?, ?, 1) ON CONFLICT(ip_hash) DO UPDATE SET window_start = excluded.window_start, count = 1"
      )
      .bind(ipHash, now)
      .run();
    return { allowed: true };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, windowSeconds - (now - existing.window_start)),
    };
  }

  await db
    .prepare("UPDATE upload_rate SET count = count + 1 WHERE ip_hash = ?")
    .bind(ipHash)
    .run();

  return { allowed: true };
}
