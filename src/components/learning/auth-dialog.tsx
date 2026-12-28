import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import {
  emailSchema,
  loginSchema,
  parseLoginIdentifier,
  signupSchema,
  verificationCodeSchema,
} from "@/lib/auth-validation";
import { loginWithUsername } from "@/lib/username-login-api";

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
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null);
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
        const result = await loginWithUsername({
          username: identifier.value,
          password: input.password,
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
        throw new Error("Código inválido ou expirado. Confira o e-mail e tente novamente.");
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
                onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, ""))}
              />
            </label>
            <Button disabled={busy} className="arcade-button">
              {busy ? "Verificando…" : "Confirmar e-mail"}
            </Button>
            <button className="auth-text-button" type="button" disabled={busy} onClick={resendCode}>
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
                <p className="field-hint">Único, sem espaços; use letras, números ou sublinhado.</p>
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
                    placeholder={mode === "signup" ? "Pelo menos 6 caracteres" : "Sua senha"}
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
