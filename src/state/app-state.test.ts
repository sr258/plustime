/**
 * Sample test demonstrating Vitest with Preact Signals.
 */
import { describe, it, expect, beforeEach } from "vitest";
import { count, increment, decrement, reset, isPositive } from "./app-state";

describe("app-state", () => {
  beforeEach(() => {
    // Reset state before each test
    count.value = 0;
  });

  describe("increment", () => {
    it("increases the count by 1", () => {
      increment();
      expect(count.value).toBe(1);
    });

    it("can increment multiple times", () => {
      increment();
      increment();
      increment();
      expect(count.value).toBe(3);
    });
  });

  describe("decrement", () => {
    it("decreases the count by 1", () => {
      decrement();
      expect(count.value).toBe(-1);
    });
  });

  describe("reset", () => {
    it("sets the count back to zero", () => {
      increment();
      increment();
      reset();
      expect(count.value).toBe(0);
    });
  });

  describe("isPositive (computed)", () => {
    it("is false when count is zero", () => {
      expect(isPositive.value).toBe(false);
    });

    it("is true when count is positive", () => {
      increment();
      expect(isPositive.value).toBe(true);
    });

    it("is false when count is negative", () => {
      decrement();
      expect(isPositive.value).toBe(false);
    });
  });
});
