"use client";
import React from "react";

type Option = {
  value: string;
  label: string;
  dotClass?: string;
};

type Props = {
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  buttonClassName?: string;
  menuClassName?: string;
  optionClassName?: string;
};

export default function CustomSelect({
  value,
  options,
  onChange,
  placeholder = "Select",
  disabled = false,
  className = "",
  buttonClassName = "",
  menuClassName = "",
  optionClassName = "",
}: Props) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (!ref.current || ref.current.contains(event.target as Node)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const selected = options.find((option) => option.value === value);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-sm font-medium text-slate-800 shadow-sm ${
          disabled ? "cursor-not-allowed opacity-60" : "hover:bg-slate-50"
        } ${buttonClassName}`}
      >
        <span className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
          {selected?.dotClass && (
            <span className={`h-2 w-2 rounded-full ${selected.dotClass}`} />
          )}
          {selected?.label || placeholder}
          </span>
          <span className="text-slate-400">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-transform duration-200 ${
                open ? "rotate-180" : "rotate-0"
              }`}
              aria-hidden="true"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        </span>
      </button>
      {open && !disabled && (
        <div
          className={`absolute z-[9999] mt-2 w-full rounded-xl border border-slate-200 bg-white p-1 shadow-lg ${menuClassName}`}
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 ${optionClassName}`}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              {option.dotClass && (
                <span className={`h-2 w-2 rounded-full ${option.dotClass}`} />
              )}
              <span>{option.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
