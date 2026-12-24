import { createServer } from "node:http";
import { createClient } from "@supabase/supabase-js";

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function createSupabaseFetch(apiKey) {
  return (input, init) => {
    const headers = new Headers(
      typeof Request !== "undefined" && input instanceof Request
        ? input.headers
        : undefined,
    );

    if (init?.headers) {
      new Headers(init.headers).forEach((value, key) => headers.set(key, value));
    }

    const isNewApiKey =
      apiKey.startsWith("sb_publishable_") || apiKey.startsWith("sb_secret_");
    if (
      isNewApiKey &&
      headers.get("Authorization") === `Bearer ${apiKey}`
    ) {
      headers.delete("Authorization");
    }

    headers.set("apikey", apiKey);
    return fetch(input, { ...init, headers });
  };
}

const supabaseUrl = requiredEnv("SUPABASE_URL");
const publishableKey = requiredEnv("SUPABASE_PUBLISHABLE_KEY");
const serviceRoleKey = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
const allowedOrigins = new Set(
  requiredEnv("WEB_ORIGINS")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
);

for (const origin of allowedOrigins) {
  if (new URL(origin).origin !== origin) {
    throw new Error(`WEB_ORIGINS must contain origins without paths: ${origin}`);
  }
}

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  global: { fetch: createSupabaseFetch(serviceRoleKey) },
  auth: { persistSession: false, autoRefreshToken: false },
});
const supabaseAuth = createClient(supabaseUrl, publishableKey, {
  global: { fetch: createSupabaseFetch(publishableKey) },
  auth: { persistSession: false, autoRefreshToken: false },
});

const loginPath = "/api/auth/username-login";
const maxBodyBytes = 2048;
const invalidCredentials = {
  ok: false,
  reason: "invalid_credentials",
};

function sendJson(response, status, body) {
  response.writeHead(status, {
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
  });
  response.end(JSON.stringify(body));
}

function applyCors(request, response) {
  const origin = request.headers.origin;
  if (!origin || !allowedOrigins.has(origin)) return false;

  response.setHeader("Access-Control-Allow-Origin", origin);
  response.setHeader("Vary", "Origin");
  return true;
}

async function readJson(request) {
  if (Number(request.headers["content-length"]) > maxBodyBytes) {
    throw Object.assign(new Error("Request body is too large."), {
      status: 413,
    });
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBodyBytes) {
      throw Object.assign(new Error("Request body is too large."), {
        status: 413,
      });
    }
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw Object.assign(new Error("Request body must be valid JSON."), {
      status: 400,
    });
  }
}

async function handleUsernameLogin(request, response) {
  if (request.method === "OPTIONS") {
    if (!applyCors(request, response)) {
      return sendJson(response, 403, { error: "Origin not allowed." });
    }

    response.writeHead(204, {
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Max-Age": "86400",
    });
    return response.end();
  }

  if (request.method !== "POST") {
    response.setHeader("Allow", "POST, OPTIONS");
    return sendJson(response, 405, { error: "Method not allowed." });
  }

  if (!applyCors(request, response)) {
    return sendJson(response, 403, { error: "Origin not allowed." });
  }

  if (!request.headers["content-type"]?.startsWith("application/json")) {
    return sendJson(response, 415, { error: "Expected JSON." });
  }

  let body;
  try {
    body = await readJson(request);
  } catch (error) {
    const status = error?.status === 413 ? 413 : 400;
    return sendJson(response, status, { error: "Invalid request." });
  }

  const username =
    typeof body?.username === "string"
      ? body.username.trim().toLowerCase()
      : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!/^[a-z0-9_]{3,24}$/.test(username) || password.length < 1 || password.length > 128) {
    return sendJson(response, 400, { error: "Invalid request." });
  }

  const { data: profiles, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("id")
    .eq("username", username)
    .limit(2);

  if (profileError) {
    console.error("[Auth API] Username lookup failed:", profileError.code);
    return sendJson(response, 503, { error: "Authentication is temporarily unavailable." });
  }

  if (!profiles || profiles.length !== 1) {
    return sendJson(response, 401, invalidCredentials);
  }

  const { data: userResult, error: userError } =
    await supabaseAdmin.auth.admin.getUserById(profiles[0].id);

  if (userError) {
    if (userError.status === 404) {
      return sendJson(response, 401, invalidCredentials);
    }
    console.error("[Auth API] Could not resolve username:", userError.code);
    return sendJson(response, 503, { error: "Authentication is temporarily unavailable." });
  }

  const email = userResult.user.email;
  if (!email) return sendJson(response, 401, invalidCredentials);

  const { data: authResult, error: authError } =
    await supabaseAuth.auth.signInWithPassword({ email, password });

  if (authError) {
    if (authError.status === 429) {
      return sendJson(response, 429, { error: "Too many attempts. Try again later." });
    }
    return sendJson(response, 401, invalidCredentials);
  }

  if (!authResult.session) {
    console.error("[Auth API] Password sign-in returned no session.");
    return sendJson(response, 503, { error: "Authentication is temporarily unavailable." });
  }

  return sendJson(response, 200, {
    ok: true,
    session: {
      access_token: authResult.session.access_token,
      refresh_token: authResult.session.refresh_token,
    },
  });
}

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url ?? "/", "http://localhost").pathname;

  if (pathname === "/healthz" && request.method === "GET") {
    return sendJson(response, 200, { status: "ok" });
  }

  if (pathname !== loginPath) {
    return sendJson(response, 404, { error: "Not found." });
  }

  try {
    await handleUsernameLogin(request, response);
  } catch (error) {
    console.error("[Auth API] Request failed:", error);
    if (!response.headersSent) {
      sendJson(response, 500, {
        error: "Authentication is temporarily unavailable.",
      });
    } else {
      response.destroy();
    }
  }
});

const port = Number(process.env.PORT ?? 10000);
server.listen(port, "0.0.0.0", () => {
  console.info(`[Auth API] Listening on port ${port}.`);
});
