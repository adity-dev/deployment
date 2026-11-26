import { useEffect, useState } from "react";

export default function QuantityInput({ quantity, max, label, onChange, disabled = false }) {
  const [draft, setDraft] = useState(String(quantity));

  useEffect(() => {
    setDraft(String(quantity));
  }, [quantity]);

  async function commit() {
    const parsed = Number(draft);
    if (!Number.isInteger(parsed) || parsed < 1) {
      setDraft(String(quantity));
      return;
    }

    const next = max > 0 ? Math.min(parsed, max) : parsed;
    setDraft(String(next));
    if (next === quantity) return;

    try {
      await onChange(next);
    } catch (error) {
      setDraft(String(quantity));
      alert(error.message);
    }
  }

  return (
    <label>{label}<input
      type="number"
      min="1"
      max={max}
      value={draft}
      disabled={disabled}
      onChange={event => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={event => {
        if (event.key === "Enter") event.currentTarget.blur();
      }}
    /></label>
  );
}
