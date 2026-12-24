import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .email("Digite um e-mail válido.")
  .max(255)
  .toLowerCase();

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "O nome de usuário precisa ter pelo menos 3 caracteres.")
  .max(24, "O nome de usuário pode ter no máximo 24 caracteres.")
  .regex(
    /^[a-z0-9_]+$/,
    "Use apenas letras sem acento, números e sublinhado.",
  );

export const signupSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(1, "Digite seu nome.")
      .max(60, "Seu nome pode ter no máximo 60 caracteres."),
    username: usernameSchema,
    email: emailSchema,
    password: z
      .string()
      .min(6, "A senha precisa ter pelo menos 6 caracteres.")
      .max(128, "A senha pode ter no máximo 128 caracteres."),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "Digite seu nome de usuário ou e-mail.")
    .max(255),
  password: z.string().min(1, "Digite sua senha."),
});

export function parseLoginIdentifier(value: string) {
  const identifier = loginSchema.shape.identifier.parse(value);
  return identifier.includes("@")
    ? { type: "email" as const, value: emailSchema.parse(identifier) }
    : { type: "username" as const, value: usernameSchema.parse(identifier) };
}

export const verificationCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Digite o código de 6 dígitos enviado para seu e-mail.");
