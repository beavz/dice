import { spellWithSaveRollStrategy } from "./spellWithSave";

describe("spellWithSave", () => {
  describe("initialize", () => {
    it("should initialize with default values", () => {
      expect(spellWithSaveRollStrategy.initialize()).toEqual({
        type: "spellWithSave",
        args: {
          difficulty: 14,
          damageDice: [12, 12],
          options: { criticalSuccess: 20 },
        },
      });
    });
  });
});
