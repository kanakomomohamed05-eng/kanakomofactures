import { describe, expect, it } from "vitest";
import {
  addDays,
  diffDays,
  formatDate,
  formatFCFA,
  formatFCFACompact,
  formatQuantity,
} from "@/lib/format";

const NBSP = "\u00A0";

describe("formatFCFA", () => {
  it("formats integer amounts with French grouping", () => {
    expect(formatFCFA(1_250_000)).toBe(`1${NBSP}250${NBSP}000${NBSP}FCFA`);
    expect(formatFCFA(0)).toBe(`0${NBSP}FCFA`);
  });
  it("never shows decimals", () => {
    expect(formatFCFA(999.6)).toBe(`1${NBSP}000${NBSP}FCFA`);
  });
  it("has a compact form for large amounts", () => {
    expect(formatFCFACompact(12_500_000)).toBe(`12,5${NBSP}M${NBSP}FCFA`);
    expect(formatFCFACompact(850_000)).toBe(`850${NBSP}000${NBSP}FCFA`);
  });
});

describe("dates", () => {
  it("formats dates in French without timezone drift", () => {
    expect(formatDate("2026-01-08")).toBe("8 janvier 2026");
  });
  it("adds days across month boundaries", () => {
    expect(addDays("2026-01-20", 30)).toBe("2026-02-19");
  });
  it("computes day differences", () => {
    expect(diffDays("2026-12-01", "2026-12-15")).toBe(14);
  });
  it("formats quantities", () => {
    expect(formatQuantity(1.5)).toBe("1,5");
  });
});
