"use client";

import { useMemo, useState } from "react";
import XpContextMenu, { type XpContextMenuItem } from "./XpContextMenu";
import XpDropButton from "./XpDropButton";
import XpInput from "./XpInput";
import "./XpPrimitives.css";

interface XpComboBoxProps {
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
}

export default function XpComboBox({ value, options, onChange }: XpComboBoxProps) {
  const [open, setOpen] = useState(false);

  const items = useMemo<XpContextMenuItem[]>(
    () =>
      options.map((option) => ({
        id: option.value,
        label: option.label,
        checked: option.value === value,
        onSelect: () => {
          onChange(option.value);
          setOpen(false);
        },
      })),
    [onChange, options, value],
  );

  return (
    <div className="xp-ui-combobox">
      <XpInput value={value} onChange={(event) => onChange(event.target.value)} />
      <button
        type="button"
        className="xp-ui-combobox__toggle"
        aria-label="Open combobox options"
        onClick={() => setOpen((current) => !current)}
      >
        <XpDropButton pressed={open} />
      </button>
      {open ? (
        <div className="xp-ui-combobox__dropdown">
          <XpContextMenu items={items} />
        </div>
      ) : null}
    </div>
  );
}
