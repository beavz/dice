import { attackRollStrategy } from "./attack";

describe("attack", () => {
  describe("initialize", () => {
    it("should initialize with default values", () => {
      expect(attackRollStrategy.initialize()).toEqual({
        type: "attack",
        args: {
          difficulty: 16,
          damageDice: [6],
          options: { criticalSuccess: 20 },
        },
      });
    });
  });
});
