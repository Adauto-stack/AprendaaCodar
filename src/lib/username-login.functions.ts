import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { usernameSchema } from "./auth-validation";

const usernameLoginInput = z.object({
  username: usernameSchema,
  password: z.string().min(1).max(128),
});

const invalidCredentials = {
  ok: false as const,
  reason: "invalid_credentials" as const,
};

export const signInWithUsername = createServerFn({ method: "POST" })
  .validator(usernameLoginInput)
  .handler(async ({ data }) => {
    const supabaseUrl = process.env["SUPABASE_URL"];
    const publishableKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
    const serviceRoleKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];

    if (!supabaseUrl || !publishableKey || !serviceRoleKey) {
      console.error("[Auth] Username login is missing server configuration.");
      throw new Error("O login por nome de usuário está indisponível no servidor.");
    }

    const profileUrl = new URL("/rest/v1/profiles", supabaseUrl);
    profileUrl.searchParams.set("select", "id");
    profileUrl.searchParams.set("username", `eq.${data.username}`);
    profileUrl.searchParams.set("limit", "2");

    const profileHeaders = new Headers({ apikey: serviceRoleKey });
    if (!serviceRoleKey.startsWith("sb_secret_")) {
      profileHeaders.set("Authorization", `Bearer ${serviceRoleKey}`);
    }
    const profileResponse = await fetch(profileUrl, {
      headers: profileHeaders,
    });

    if (!profileResponse.ok) {
      console.error(
        `[Auth] Username lookup failed with status ${profileResponse.status}.`,
      );
      throw new Error(
        "O login por nome de usuário está indisponível. Aplique a alteração SQL do projeto.",
      );
    }

    const profileRows = z
      .array(z.object({ id: z.string().uuid() }))
      .safeParse(await profileResponse.json());

    if (!profileRows.success) {
      console.error("[Auth] Username lookup returned an invalid response.");
      throw new Error("Não foi possível concluir o login agora.");
    }

    const profile = profileRows.data[0];
    if (!profile) return invalidCredentials;

    const { supabaseAdmin } = await import(
      "@/integrations/supabase/client.server"
    );
    const { data: userResult, error: userError } =
      await supabaseAdmin.auth.admin.getUserById(profile.id);

    if (userError) {
      console.error("[Auth] Could not resolve the username's auth account.");
      throw new Error("Não foi possível concluir o login agora.");
    }

    const email = userResult.user.email;
    if (!email) return invalidCredentials;

    const { createClient } = await import("@supabase/supabase-js");
    const authClient = createClient(supabaseUrl, publishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
    const { data: authResult, error: authError } =
      await authClient.auth.signInWithPassword({
        email,
        password: data.password,
      });

    if (authError) return invalidCredentials;

    if (!authResult.session) {
      console.error("[Auth] Username sign-in returned no session.");
      throw new Error("Não foi possível concluir o login agora.");
    }

    return {
      ok: true as const,
      session: {
        access_token: authResult.session.access_token,
        refresh_token: authResult.session.refresh_token,
      },
    };
  });
