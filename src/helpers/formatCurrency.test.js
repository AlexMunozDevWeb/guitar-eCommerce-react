import { describe, expect, it } from "vitest";
import { formatCurrency } from "./formatCurrency";

// Intl usa un espacio duro (U+00A0) antes del símbolo €.
const normalize = (text) => text.replace(/\s/g, " ");

describe("formatCurrency", () => {
  it("formatea en euros con convención española", () => {
    expect(normalize(formatCurrency(299))).toBe("299,00 €");
  });

  it("usa separador de miles también con 4 cifras", () => {
    expect(normalize(formatCurrency(1007))).toBe("1.007,00 €");
  });
});
