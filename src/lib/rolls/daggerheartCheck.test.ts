import { daggerheartCheckRollStrategy } from "./daggerheartCheck";

describe("daggerheartCheck", () => {
  describe("initialize", () => {
    it("should initialize with default values", () => {
      expect(daggerheartCheckRollStrategy.initialize()).toEqual({
        type: "daggerheartCheck",
        args: { difficulty: 15 },
      });
    });
  });
});
