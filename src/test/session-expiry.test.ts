import { describe, expect, it } from "vitest";
import {
  hasSessionExpiredForInactivity,
  SESSION_INACTIVITY_LIMIT_MS,
} from "@/lib/session-expiry";

describe("expiração por inatividade", () => {
  it("mantém a sessão durante as duas semanas desde a última atividade", () => {
    expect(
      hasSessionExpiredForInactivity(
        String(1_000),
        1_000 + SESSION_INACTIVITY_LIMIT_MS - 1,
      ),
    ).toBe(false);
  });

  it("expira a sessão ao completar duas semanas sem atividade", () => {
    expect(
      hasSessionExpiredForInactivity(
        String(1_000),
        1_000 + SESSION_INACTIVITY_LIMIT_MS,
      ),
    ).toBe(true);
  });

  it("trata timestamp ausente ou inválido como sessão nova", () => {
    expect(hasSessionExpiredForInactivity(null)).toBe(false);
    expect(hasSessionExpiredForInactivity("invalid")).toBe(false);
  });
});
