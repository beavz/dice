type EditIconProps = {
  className?: string;
};

export function EditIcon({ className }: EditIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={14}
      height={14}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinejoin="round"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 20 L4 16 L16 4 L20 8 L8 20 Z" />
      <path d="M13 7 L17 11" />
    </svg>
  );
}
