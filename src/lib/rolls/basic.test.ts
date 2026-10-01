import { basicRollStrategy } from "./basic";

describe("basic", () => {
  describe("initialize", () => {
    it("should initialize with default values", () => {
      expect(basicRollStrategy.initialize()).toEqual({
        type: "basic",
        args: { die: 20 },
      });
    });
  });
});
