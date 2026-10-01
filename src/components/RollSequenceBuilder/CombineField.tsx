"use client";

import { SelectField } from "@/components/core/SelectField";
import { listCombiners, type Combiner } from "@/lib/combineOutcomes";

type CombineFieldProps = {
  value: Combiner;
  onChange: (action: Combiner) => void;
  label?: string | null;
};

export function CombineField({
  value,
  onChange,
  label = "Combine using",
}: CombineFieldProps) {
  return (
    <SelectField
      label={label ?? undefined}
      value={value}
      onChange={onChange}
      options={listCombiners()}
    />
  );
}
