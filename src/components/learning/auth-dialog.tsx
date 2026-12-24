import { useState, type FormEvent } from "react";
import { z } from "zod";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import {
  emailSchema,
  loginSchema,
  parseLoginIdentifier,
  signupSchema,
  verificationCodeSchema,
} from "@/lib/auth-validation";
import { signInWithUsername } from "@/lib/username-login.functions";

type AuthMode = "signup" | "login" | "forgot";
const loginFailureMessage =
  "Não foi possível entrar. Confira usuário/e-mail e senha. Se acabou de criar a conta, confirme o código enviado ao cadastro.";

function messageFor(error: unknown, fallback: string) {
  if (error instanceof z.ZodError) {
    return error.issues[0]?.message ?? "Confira os dados informados.";
  }
  return error instanceof Error ? error.message : fallback;
}

export function AuthDialog({
  open,
  onOpenChange,
  initial = "signup",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial?: "signup" | "login";
}) {
  const [mode, setMode] = useState<AuthMode>(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [verificationEmail, setVerificationEmail] = useState<string | null>(
    null,
  );
  const [verificationCode, setVerificationCode] = useState("");

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setMessage("");
    setVerificationEmail(null);
    setVerificationCode("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);

    try {
      if (mode === "signup") {
        const input = signupSchema.parse({
          displayName: form.get("displayName"),
          username: form.get("username"),
          email: form.get("email"),
          password: form.get("password"),
          confirmPassword: form.get("confirmPassword"),
        });
        const { data, error } = await supabase.auth.signUp({
          email: input.email,
          password: input.password,
          options: {
            data: {
              display_name: input.displayName,
              username: input.username,
            },
          },
        });

        if (error) throw error;
        if (data.session) {
          await supabase.auth.signOut();
          setMessage(
            "A confirmação de e-mail está desativada no Supabase. Ative-a para exigir o código de 6 dígitos no cadastro.",
          );
          return;
        }

        setVerificationEmail(input.email);
        setVerificationCode("");
        setMessage(
          "Enviamos um código de 6 dígitos para seu e-mail. Ele só é solicitado durante o cadastro.",
        );
        return;
      }

      if (mode === "forgot") {
        const email = emailSchema.parse(form.get("email"));
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setMessage(
          "Se houver uma conta com esse e-mail, você receberá as instruções para redefinir a senha.",
        );
        return;
      }

      const input = loginSchema.parse({
        identifier: form.get("identifier"),
        password: form.get("password"),
      });

      const identifier = parseLoginIdentifier(input.identifier);

      if (identifier.type === "email") {
        const { error } = await supabase.auth.signInWithPassword({
          email: identifier.value,
          password: input.password,
        });
        if (error) throw new Error(loginFailureMessage);
      } else {
        const result = await signInWithUsername({
          data: { username: identifier.value, password: input.password },
        });
        if (!result.ok) throw new Error(loginFailureMessage);
        const { error } = await supabase.auth.setSession(result.session);
        if (error) throw error;
      }

      onOpenChange(false);
    } catch (error) {
      setMessage(messageFor(error, "Não foi possível continuar. Tente novamente."));
    } finally {
      setBusy(false);
    }
  }

  async function verifyEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!verificationEmail) return;
    setBusy(true);
    setMessage("");

    try {
      const token = verificationCodeSchema.parse(verificationCode);
      const { error } = await supabase.auth.verifyOtp({
        email: verificationEmail,
        token,
        type: "email",
      });
      if (error) {
        throw new Error(
          "Código inválido ou expirado. Confira o e-mail e tente novamente.",
        );
      }
      onOpenChange(false);
    } catch (error) {
      setMessage(messageFor(error, "Não foi possível confirmar o e-mail."));
    } finally {
      setBusy(false);
    }
  }

  async function resendCode() {
    if (!verificationEmail) return;
    setBusy(true);
    setMessage("");
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: verificationEmail,
      });
      if (error) throw error;
      setMessage("Se o cadastro ainda estiver pendente, um novo código foi enviado.");
    } catch (error) {
      setMessage(messageFor(error, "Não foi possível reenviar o código."));
    } finally {
      setBusy(false);
    }
  }

  async function social(provider: "google" | "lovable") {
    setBusy(true);
    setMessage("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) throw result.error;
      if (!result.redirected) onOpenChange(false);
    } catch (error) {
      setMessage(messageFor(error, "O acesso não foi concluído. Tente novamente."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="auth-dialog">
        <span className="eyebrow">PLAYER ONE · APRENDEACODAR</span>
        <DialogTitle className="pixel-title">
          {verificationEmail
            ? "Confirme seu e-mail"
            : mode === "signup"
              ? "Sua aventura começa aqui"
              : mode === "login"
                ? "Bem-vindo de volta!"
                : "Recuperar sua senha"}
        </DialogTitle>
        <DialogDescription>
          {verificationEmail
            ? `Digite o código de 6 dígitos enviado para ${verificationEmail}.`
            : "Uma conta, muitas fases. Seu progresso acompanha você."}
        </DialogDescription>

        {verificationEmail ? (
          <form onSubmit={verifyEmail} className="auth-form">
            <label>
              Código de verificação
              <input
                aria-label="Código de verificação de 6 dígitos"
                autoComplete="one-time-code"
                autoFocus
                inputMode="numeric"
                maxLength={6}
                name="code"
                pattern="[0-9]{6}"
                placeholder="000000"
                required
                value={verificationCode}
                onChange={(event) =>
                  setVerificationCode(event.target.value.replace(/\D/g, ""))
                }
              />
            </label>
            <Button disabled={busy} className="arcade-button">
              {busy ? "Verificando…" : "Confirmar e-mail"}
            </Button>
            <button
              className="auth-text-button"
              type="button"
              disabled={busy}
              onClick={resendCode}
            >
              Reenviar código
            </button>
            <button
              className="auth-text-button"
              type="button"
              disabled={busy}
              onClick={() => changeMode("signup")}
            >
              Voltar ao cadastro
            </button>
          </form>
        ) : (
          <form onSubmit={submit} className="auth-form">
            {mode === "signup" && (
              <>
                <label>
                  Nome
                  <input
                    autoComplete="name"
                    maxLength={60}
                    name="displayName"
                    placeholder="Como podemos te chamar?"
                    required
                  />
                </label>
                <label>
                  Nome de usuário
                  <input
                    autoComplete="username"
                    maxLength={24}
                    minLength={3}
                    name="username"
                    pattern="[A-Za-z0-9_]{3,24}"
                    placeholder="ex.: neto_dev"
                    required
                  />
                </label>
                <p className="field-hint">
                  Único, sem espaços; use letras, números ou sublinhado.
                </p>
              </>
            )}
            {mode === "forgot" ? (
              <label>
                E-mail da conta
                <input
                  autoComplete="email"
                  maxLength={255}
                  name="email"
                  placeholder="voce@exemplo.com"
                  required
                  type="email"
                />
              </label>
            ) : (
              <>
                {mode === "login" && (
                  <label>
                    Nome de usuário ou e-mail
                    <input
                      autoComplete="username"
                      maxLength={255}
                      name="identifier"
                      placeholder="Seu usuário ou e-mail"
                      required
                    />
                  </label>
                )}
                {mode === "signup" && (
                  <label>
                    E-mail
                    <input
                      autoComplete="email"
                      maxLength={255}
                      name="email"
                      placeholder="voce@exemplo.com"
                      required
                      type="email"
                    />
                  </label>
                )}
                <label>
                  Senha
                  <input
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    maxLength={128}
                    minLength={mode === "signup" ? 6 : undefined}
                    name="password"
                    placeholder={
                      mode === "signup"
                        ? "Pelo menos 6 caracteres"
                        : "Sua senha"
                    }
                    required
                    type="password"
                  />
                </label>
                {mode === "signup" && (
                  <label>
                    Confirmar senha
                    <input
                      autoComplete="new-password"
                      maxLength={128}
                      minLength={6}
                      name="confirmPassword"
                      placeholder="Digite a senha novamente"
                      required
                      type="password"
                    />
                  </label>
                )}
              </>
            )}
            <Button disabled={busy} className="arcade-button">
              {busy
                ? "Aguarde…"
                : mode === "signup"
                  ? "Criar minha conta"
                  : mode === "login"
                    ? "Entrar na aventura"
                    : "Enviar instruções"}
            </Button>
          </form>
        )}

        {message && (
          <p role="status" className="form-message">
            {message}
          </p>
        )}

        {!verificationEmail && mode !== "forgot" && (
          <>
            <div className="divider-label">ou continue com</div>
            <Button
              className="google-button"
              variant="outline"
              disabled={busy}
              type="button"
              onClick={() => social("google")}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              Continuar com Google
            </Button>
            <Button
              variant="outline"
              className="provider-button"
              disabled={busy}
              type="button"
              onClick={() => social("lovable")}
            >
              <LovableMark />
              Continuar com Lovable
            </Button>
          </>
        )}

        <div className="auth-switch">
          {mode === "signup" ? (
            <button type="button" onClick={() => changeMode("login")}>
              Já tenho uma conta
            </button>
          ) : (
            <button type="button" onClick={() => changeMode("signup")}>
              Ainda não tenho uma conta
            </button>
          )}
          {mode === "login" && (
            <button type="button" onClick={() => changeMode("forgot")}>
              Esqueci minha senha
            </button>
          )}
          {mode === "forgot" && (
            <button type="button" onClick={() => changeMode("login")}>
              Voltar ao login
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
