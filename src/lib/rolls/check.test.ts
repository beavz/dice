import { checkRollStrategy } from "./check";

describe("check", () => {
  describe("initialize", () => {
    it("should initialize with default values", () => {
      expect(checkRollStrategy.initialize()).toEqual({
        type: "check",
        args: { difficulty: 15, options: { criticalSuccess: 20 } },
      });
    });
  });

  describe("label", () => {
    it("should leave out the default critical success", () => {
      expect(
        checkRollStrategy.label({
          type: "check",
          args: { difficulty: 15, options: { criticalSuccess: 20 } },
        }),
      ).toBe("DC 15 check");
    });

    it("should include a non-default critical success", () => {
      expect(
        checkRollStrategy.label({
          type: "check",
          args: { difficulty: 15, options: { criticalSuccess: 19 } },
        }),
      ).toBe("DC 15 check (crit success on 19)");
    });

    it("should include a critical failure", () => {
      expect(
        checkRollStrategy.label({
          type: "check",
          args: {
            difficulty: 15,
            options: { criticalSuccess: 20, criticalFailure: 1 },
          },
        }),
      ).toBe("DC 15 check (crit failure on 1)");
    });
  });
});
