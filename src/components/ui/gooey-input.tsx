"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Search } from "lucide-react";
import { cn } from "@/utils/cn";

function GooeyFilter({ filterId, blur }: { filterId: string; blur: number }) {
  return (
    <svg className="absolute size-0" aria-hidden="true">
      <defs>
        <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="blur" />
          <feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10" result="goo" />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </defs>
    </svg>
  );
}

export interface GooeyInputClassNames {
  root?: string;
  filterWrap?: string;
  buttonRow?: string;
  trigger?: string;
  input?: string;
  bubble?: string;
  bubbleSurface?: string;
}

export interface GooeyInputProps {
  placeholder?: string;
  className?: string;
  classNames?: GooeyInputClassNames;
  collapsedWidth?: number;
  expandedWidth?: number;
  expandedOffset?: number;
  gooeyBlur?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  inputId?: string;
  controls?: string;
  label?: string;
}

export function GooeyInput({
  placeholder = "Type to search...", className, classNames,
  collapsedWidth = 115, expandedWidth = 200, expandedOffset = 50, gooeyBlur = 5,
  value, defaultValue = "", onValueChange, open, onOpenChange, disabled = false,
  inputId, controls, label = placeholder,
}: GooeyInputProps) {
  const filterId = `gooey-filter-${useId().replace(/:/g, "")}`;
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  const [expanded, setExpanded] = useState(false);
  const [text, setText] = useState(defaultValue);
  const active = open ?? expanded;
  const reduced = useReducedMotion();
  const transition = reduced ? { duration: 0 } : { duration: 0.4, type: "spring" as const, bounce: 0.25 };

  function change(next: string) {
    if (value === undefined) setText(next);
    onValueChange?.(next);
  }
  function toggle(next: boolean) {
    if (open === undefined) setExpanded(next);
    if (!next) change("");
    onOpenChange?.(next);
  }
  useLayoutEffect(() => {
    if (active) input.current?.focus({ preventScroll: true });
  }, [active]);

  // Only filter the surfaces: the input, caret and icon stay crisp and accessible.
  const width = active ? expandedWidth + expandedOffset : collapsedWidth;
  return (
    <motion.div
      className={cn("relative flex h-11 max-w-full items-center", className, classNames?.root)}
      initial={false} animate={{ width }} transition={transition}
    >
      <GooeyFilter filterId={filterId} blur={gooeyBlur} />
      <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0", classNames?.filterWrap)}
        style={{ filter: reduced || !active ? undefined : `url(#${filterId})` }}>
        <motion.div className={cn("absolute inset-y-0 right-0 rounded-full bg-slate-200", classNames?.buttonRow)}
          initial={false} animate={{ left: active ? expandedOffset : 0 }} transition={transition} />
        <motion.div className={cn("absolute inset-y-0 left-0 size-11", classNames?.bubble)}
          initial={false} animate={{ scale: active ? 1 : 0 }} transition={transition}>
          <div className={cn("size-full rounded-full bg-slate-200", classNames?.bubbleSurface)} />
        </motion.div>
      </div>
      <button type="button" ref={trigger} disabled={disabled} aria-label={label} aria-expanded={active}
        aria-controls={controls} onClick={() => active ? input.current?.focus() : toggle(true)}
        className={cn("relative flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-medium text-ink disabled:opacity-50", active ? "w-11" : "w-full", classNames?.trigger)}>
        <Search size={21} strokeWidth={1.8} aria-hidden="true" />
        {!active && collapsedWidth > 80 && placeholder}
      </button>
      {active && (
        <input ref={input} id={inputId} type="search" enterKeyHint="search" autoComplete="off"
          aria-label={label} aria-controls={controls} placeholder={placeholder} value={value ?? text}
          disabled={disabled} onChange={(event) => change(event.target.value)}
          onBlur={() => { if (open === undefined && !(value ?? text)) toggle(false); }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              toggle(false);
              trigger.current?.focus();
            }
          }}
          style={{ left: expandedOffset, width: `calc(100% - ${expandedOffset}px)` }}
          className={cn("absolute h-11 min-w-0 rounded-full bg-transparent px-4 text-base text-ink outline-none placeholder:text-graphite focus-visible:ring-1 focus-visible:ring-zg-deep/40", classNames?.input)} />
      )}
    </motion.div>
  );
}

export default GooeyInput;
