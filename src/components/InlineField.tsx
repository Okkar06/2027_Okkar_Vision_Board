import { useState } from "react";

type InlineFieldProps = {
  id?: string;
  label: string;
  value: string;
  maxLength: number;
  className?: string;
  onCommit: (value: string) => void;
};

/** Text input that saves on Enter or blur and goes back on Escape. */
export function InlineField({
  id,
  label,
  value,
  maxLength,
  className = "",
  onCommit,
}: InlineFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);

  function commit() {
    if (draft !== null && draft !== value) onCommit(draft);
    setDraft(null);
  }

  return (
    <input
      id={id}
      className={`field ${className}`}
      type="text"
      aria-label={label}
      maxLength={maxLength}
      value={draft ?? value}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") commit();
        if (event.key === "Escape") setDraft(null);
      }}
    />
  );
}
