import { contactFormSchema, sanitizePlainText } from "../../lib/validation";
import {
  checkRateLimit,
  enforceSameOrigin,
  errorResponse,
  hashClientIp,
  jsonResponse,
  verifyTurnstileToken,
  type Env,
} from "../_lib/helpers";

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const originError = enforceSameOrigin(request, env);
  if (originError) return originError;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return errorResponse("INVALID_JSON", "Expected JSON payload.", 400);
  }

  const turnstileToken = String(body.turnstileToken || "");
  const clientIp = request.headers.get("CF-Connecting-IP");
  const turnstileCheck = await verifyTurnstileToken(
    turnstileToken,
    env.TURNSTILE_SECRET,
    clientIp,
    env.ENVIRONMENT
  );
  if (!turnstileCheck.ok) {
    return errorResponse("TURNSTILE_FAILED", turnstileCheck.error || "Verification failed.", 400);
  }

  const ipHash = await hashClientIp(request, env.IP_HASH_SALT);
  const rate = await checkRateLimit(env.DB, `contact:${ipHash}`, 5, 3600);
  if (!rate.allowed) {
    return errorResponse(
      "RATE_LIMITED",
      "Too many messages sent recently. Please try again later.",
      429
    );
  }

  const parsed = contactFormSchema.safeParse({
    name: sanitizePlainText(String(body.name || ""), 100),
    email: String(body.email || "").trim(),
    subject: sanitizePlainText(String(body.subject || ""), 160),
    message: sanitizePlainText(String(body.message || ""), 2000),
  });

  if (!parsed.success) {
    return errorResponse(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Please check your form fields.",
      400
    );
  }

  const id = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  await env.DB.prepare(
    "INSERT INTO contact_messages (id, name, email, subject, message, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  )
    .bind(
      id,
      parsed.data.name,
      parsed.data.email,
      parsed.data.subject,
      parsed.data.message,
      createdAt
    )
    .run();

  return jsonResponse({ ok: true, id }, 201);
};
