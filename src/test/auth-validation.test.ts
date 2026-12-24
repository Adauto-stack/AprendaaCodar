import { describe, expect, it } from "vitest";
import {
  loginSchema,
  parseLoginIdentifier,
  signupSchema,
  usernameSchema,
  verificationCodeSchema,
} from "../lib/auth-validation";

describe("validação de cadastro e login", () => {
  it("normaliza o nome de usuário e rejeita caracteres fora do formato", () => {
    expect(usernameSchema.parse("  Neto_Dev  ")).toBe("neto_dev");
    expect(usernameSchema.safeParse("nome com espaço").success).toBe(false);
  });

  it("exige que a senha e a confirmação coincidam", () => {
    const input = {
      displayName: "Neto",
      username: "neto_dev",
      email: "neto@example.com",
      password: "senha-segura",
      confirmPassword: "outra-senha",
    };

    expect(signupSchema.safeParse(input).success).toBe(false);
    expect(signupSchema.safeParse({ ...input, confirmPassword: input.password }).success).toBe(
      true,
    );
  });

  it("exige exatamente seis dígitos para confirmar o e-mail", () => {
    expect(verificationCodeSchema.safeParse("123456").success).toBe(true);
    expect(verificationCodeSchema.safeParse("12345").success).toBe(false);
  });

  it("identifica e normaliza login por usuário ou por e-mail", () => {
    expect(
      parseLoginIdentifier(
        loginSchema.parse({
        identifier: "  Neto_dev ",
        password: "senha-segura",
        }).identifier,
      ),
    ).toEqual({ type: "username", value: "neto_dev" });
    expect(
      parseLoginIdentifier(" NETO@EXAMPLE.COM "),
    ).toEqual({
      type: "email",
      value: "neto@example.com",
    });
  });
});
