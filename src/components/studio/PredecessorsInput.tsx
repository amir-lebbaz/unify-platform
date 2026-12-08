"use client";

import React, { useEffect, useState } from "react";
import { parsePredecessors } from "@/lib/projectScheduler";

export function PredecessorsInput({
  value,
  onChangeRaw,
  disabled = false,
  placeholder = "-",
  className = "",
}: {
  value: string[];
  onChangeRaw: (raw: string) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}) {
  const [focused, setFocused] = useState(false);
  const [draftText, setDraftText] = useState(() => value.join(", "));

  useEffect(() => {
    if (!focused) {
      setDraftText(value.join(", "));
    }
  }, [value, focused]);

  return (
    <input
      type="text"
      dir="ltr"
      disabled={disabled}
      value={draftText}
      placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onChange={(e) => {
        const next = e.target.value;
        setDraftText(next);
        onChangeRaw(next);
      }}
      onBlur={() => {
        setFocused(false);
        setDraftText(parsePredecessors(draftText).join(", "));
      }}
      className={className}
    />
  );
}
