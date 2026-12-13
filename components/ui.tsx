"use client";

import { useEffect, useRef, useState } from "react";
import { useProgress } from "@/lib/progress";

export function Window({
  title,
  children,
  accent,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  accent?: "mint" | "lilac" | "butter";
  className?: string;
}) {
  return (
    <section className={`win ${accent ? `win--${accent}` : ""} ${className}`}>
      <header className="win__bar">
        <span className="win__title">{title}</span>
        <span className="win__btns" aria-hidden>
          <i>_</i>
          <i>□</i>
          <i>×</i>
        </span>
      </header>
      <div className="win__body">{children}</div>
    </section>
  );
}

export function ProgressBar({ value, total, label }: { value: number; total: number; label?: string }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  const blocks = 20;
  const filled = Math.round((pct / 100) * blocks);
  return (
    <div className="pbar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      {label && <span className="pbar__label">{label}</span>}
      <span className="pbar__track">
        {Array.from({ length: blocks }, (_, i) => (
          <span key={i} className={i < filled ? "on" : ""} />
        ))}
      </span>
      <span className="pbar__pct">
        {value}/{total} · {pct}%
      </span>
    </div>
  );
}

export function Check({ k, children }: { k: string; children: React.ReactNode }) {
  const p = useProgress();
  const on = p.done(k);
  return (
    <label className={`check ${on ? "check--on" : ""}`}>
      <input type="checkbox" checked={on} onChange={() => p.toggle(k)} />
      <span className="check__box" aria-hidden>
        {on ? "✓" : ""}
      </span>
      <span className="check__text">{children}</span>
    </label>
  );
}

export function Timer({ seconds = 120 }: { seconds?: number }) {
  const [left, setLeft] = useState(seconds);
  const [running, setRunning] = useState(false);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) return;
    ref.current = setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (ref.current) clearInterval(ref.current);
    };
  }, [running]);

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  return (
    <span className={`timer ${left === 0 ? "timer--up" : ""}`}>
      <span className="timer__lcd">
        {mm}:{ss}
      </span>
      <button className="btn btn--sm" onClick={() => (left === 0 ? setLeft(seconds) : setRunning((r) => !r))}>
        {left === 0 ? "↺" : running ? "❚❚" : "▶"}
      </button>
      <button
        className="btn btn--sm"
        onClick={() => {
          setRunning(false);
          setLeft(seconds);
        }}
      >
        reset
      </button>
    </span>
  );
}

export function QuestionCard({ k, q, idx }: { k: string; q: string; idx: number }) {
  const p = useProgress();
  const [open, setOpen] = useState(false);
  const noteKey = `note:${k}`;
  return (
    <div className={`qcard ${p.done(k) ? "qcard--done" : ""}`}>
      <div className="qcard__head">
        <span className="qcard__num">Q{idx + 1}</span>
        <p className="qcard__q" lang="en">
          {q}
        </p>
      </div>
      <div className="qcard__tools">
        <Timer />
        <button className="btn btn--sm" onClick={() => setOpen((o) => !o)}>
          {open ? "ẩn ghi chú" : "ghi chú"}
        </button>
        <Check k={k}>Trả lời trơn tru trong 2 phút</Check>
      </div>
      {open && (
        <textarea
          className="qcard__note"
          placeholder="Dàn ý trả lời (tiếng Anh): point → example from the project → trade-off…"
          value={p.note(noteKey)}
          onChange={(e) => p.setNote(noteKey, e.target.value)}
          rows={5}
        />
      )}
    </div>
  );
}
