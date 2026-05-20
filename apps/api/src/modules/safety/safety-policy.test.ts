import { describe, expect, it } from "vitest";
import { assertAllowedShoppingAction } from "./safety-policy";

describe("Safety policy", () => {
  it("blocks automatic payment", () => {
    expect(() => assertAllowedShoppingAction("submit_payment")).toThrow();
  });

  it("allows opening a product link", () => {
    expect(() => assertAllowedShoppingAction("open_product_link")).not.toThrow();
  });
});
