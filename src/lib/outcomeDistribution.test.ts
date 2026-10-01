import { getOutcomeDistribution } from "./outcomeDistribution";
import {
  attackExamples,
  basicExamples,
  checkExamples,
  daggerheartCheckExamples,
  damageExamples,
  spellWithSaveExamples,
} from "./rolls/index.test-util";

describe("getOutcomeDistribution", () => {
  describe("calculates outcome distributions for standard rolls:", () => {
    it.each([
      ...attackExamples,
      ...basicExamples,
      ...checkExamples,
      ...daggerheartCheckExamples,
      ...damageExamples,
      ...spellWithSaveExamples,
    ])("$name", ({ roll, outcomeDistribution }) => {
      expect(getOutcomeDistribution({ initialRoll: roll, steps: [] })).toEqual(
        outcomeDistribution,
      );
    });
  });
});
