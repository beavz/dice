import { useState } from "react";
import { type Scenario, createScenario } from "@/lib/scenario";
import { type RollSequence } from "@/lib/rollSequence";

export function useScenarios() {
  const [scenarios, setScenarios] = useState(() => [createScenario()]);

  return {
    scenarios,
    add: (): void => {
      setScenarios((current) => [...current, createScenario()]);
    },
    update: (id: string, updated: RollSequence): void => {
      setScenarios((current) =>
        current.map((scenario) =>
          id === scenario.id ? createScenario(updated, id) : scenario,
        ),
      );
    },
    duplicate: (id: string): void => {
      setScenarios((current) => {
        const index = current.findIndex(hasId(id));
        if (index === -1) return current;
        return [
          ...current.slice(0, index + 1),
          createScenario({ ...current[index].roll }),
          ...current.slice(index + 1),
        ];
      });
    },
    remove: (id: string): void => {
      setScenarios((current) =>
        current.filter((scenario) => scenario.id !== id),
      );
    },
  };
}

function hasId(id: string) {
  return (scenario: Scenario) => scenario.id === id;
}
