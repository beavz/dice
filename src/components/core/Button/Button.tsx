"use client";

import type { ReactNode, Ref } from "react";
import {
  Button as AriaButton,
  type ButtonProps as AriaButtonProps,
} from "react-aria-components";
import styles from "./Button.module.scss";

export type ButtonVariant =
  "solid" | "outline" | "icon" | "ghost-icon" | "subtle-icon";

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  solid: styles.solid,
  outline: styles.outline,
  icon: styles.icon,
  "ghost-icon": styles.ghostIcon,
  "subtle-icon": styles.subtleIcon,
};

export type ButtonProps = Omit<AriaButtonProps, "className" | "children"> & {
  variant?: ButtonVariant;
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLButtonElement>;
};

export function Button({
  variant = "solid",
  className,
  ...props
}: ButtonProps) {
  const variantClass = VARIANT_CLASS[variant];
  return (
    <AriaButton
      className={className ? `${variantClass} ${className}` : variantClass}
      {...props}
    />
  );
}
