import { useId, useState } from "react";

const format = (value: number | null) =>
  value === null
    ? ""
    : value.toLocaleString("en", { maximumFractionDigits: 2 });

/**
 * Reads "1,250.50", and "12,50" from keypads that only offer a comma. Returns
 * undefined when the text isn't a usable amount.
 */
export function parseAmount(text: string): number | null | undefined {
  let clean = text.replace(/\s/g, "");
  if (!clean) return null;
  if (/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(clean)) clean = clean.replace(/,/g, "");
  else if (/^\d+,\d{1,2}$/.test(clean)) clean = clean.replace(",", ".");
  return /^(\d{1,12}(\.\d{0,2})?|\.\d{1,2})$/.test(clean)
    ? Number(clean)
    : undefined;
}

type AmountFieldProps = {
  label: string;
  context: string;
  currency: string;
  value: number | null;
  onCommit: (value: number | null) => void;
};

export function AmountField({
  label,
  context,
  currency,
  value,
  onCommit,
}: AmountFieldProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);

  function commit() {
    if (draft === null) return;
    const amount = parseAmount(draft);
    setInvalid(amount === undefined);
    if (amount === undefined) return;
    if (amount !== value) onCommit(amount);
    setDraft(null);
  }

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
        <span className="sr-only"> for {context}</span>
      </label>
      <div className="relative">
        {currency && (
          <span
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-soft"
            aria-hidden="true"
          >
            {currency}
          </span>
        )}
        <input
          id={id}
          className="field"
          style={{
            paddingLeft: currency
              ? `${currency.length * 0.7 + 1.1}rem`
              : undefined,
          }}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={draft ?? format(value)}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-error` : undefined}
          onChange={(event) => {
            setDraft(event.target.value);
            setInvalid(false);
          }}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") commit();
          }}
        />
      </div>
      {invalid && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-alert">
          Enter a number, such as 1250 or 1,250.50.
        </p>
      )}
    </div>
  );
}
