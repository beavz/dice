import { damageRollStrategy } from "./damage";

describe("damage", () => {
  describe("initialize", () => {
    it("should initialize with default values", () => {
      expect(damageRollStrategy.initialize()).toEqual({
        type: "damage",
        args: { dice: [8, 8] },
      });
    });
  });
});
