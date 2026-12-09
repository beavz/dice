"use client";

import { useEffect, useRef, useState } from "react";
import { Input, TextField } from "react-aria-components";
import { Button } from "@/components/core/Button";
import { EditIcon } from "@/components/icons/EditIcon";
import styles from "./RollTitle.module.scss";

type RollTitleProps = {
  index: number;
  name: string | undefined;
  defaultLabel: string;
  onRename: (name: string | undefined) => void;
};

export function RollTitle({
  index,
  name,
  defaultLabel,
  onRename,
}: RollTitleProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isEditing = draft !== null;
  const prefix = `Roll ${index + 1}`;
  const label = name?.trim() || defaultLabel;

  useEffect(() => {
    if (isEditing) inputRef.current?.select();
  }, [isEditing]);

  function stopEditing(save: boolean) {
    if (draft === null) return;
    if (save) onRename(draft.trim() || undefined);
    setDraft(null);
  }

  if (isEditing) {
    return (
      <span className={styles.title}>
        {`${prefix}: `}
        <TextField
          aria-label={`Name for roll ${index + 1}`}
          value={draft}
          onChange={setDraft}
          className={styles.field}
        >
          <Input
            ref={inputRef}
            placeholder={defaultLabel || prefix}
            className={styles.input}
            onBlur={() => stopEditing(true)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" && e.key !== "Escape") return;
              e.preventDefault();
              stopEditing(e.key === "Enter");
              requestAnimationFrame(() => editButtonRef.current?.focus());
            }}
          />
        </TextField>
      </span>
    );
  }

  return (
    <span className={styles.title}>
      {prefix}
      {label ? `: ${label}` : ""}
      <Button
        ref={editButtonRef}
        variant="subtle-icon"
        onPress={() => setDraft(name ?? "")}
        aria-label={`Rename roll ${index + 1}`}
      >
        <EditIcon />
      </Button>
    </span>
  );
}
