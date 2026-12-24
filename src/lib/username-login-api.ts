import { z } from "zod";

const usernameLoginResponse = z.discriminatedUnion("ok", [
  z.object({
    ok: z.literal(true),
    session: z.object({
      access_token: z.string().min(1),
      refresh_token: z.string().min(1),
    }),
  }),
  z.object({
    ok: z.literal(false),
    reason: z.literal("invalid_credentials"),
  }),
]);

export async function loginWithUsername(input: {
  username: string;
  password: string;
}) {
  const backendUrl = import.meta.env.VITE_BACKEND_URL?.replace(/\/+$/, "");
  if (!backendUrl) {
    throw new Error(
      "A API de login não está configurada. Defina VITE_BACKEND_URL no Vercel.",
    );
  }

  let response: Response;
  try {
    response = await fetch(`${backendUrl}/api/auth/username-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    throw new Error(
      "Não foi possível conectar ao servidor de autenticação. Tente novamente.",
    );
  }

  const payload = usernameLoginResponse.safeParse(
    await response.json().catch(() => null),
  );

  if (
    response.status === 401 &&
    payload.success &&
    payload.data.ok === false
  ) {
    return payload.data;
  }

  if (!response.ok || !payload.success || !payload.data.ok) {
    throw new Error(
      "O servidor de autenticação está indisponível. Tente novamente mais tarde.",
    );
  }

  return payload.data;
}
