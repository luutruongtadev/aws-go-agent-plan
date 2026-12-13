"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PLAN_META, WEEKS, allKeys, dayKey, findDay, todayISO, weekKeys } from "@/lib/plan";
import { useProgress } from "@/lib/progress";
import { Check, ProgressBar, Window } from "./ui";

function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
}

export default function Home() {
  const p = useProgress();
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => setToday(todayISO()), []);

  const hit = today ? findDay(today) : null;
  const all = allKeys();

  let status = "";
  if (today) {
    if (today < PLAN_META.start) status = `Còn ${daysBetween(today, PLAN_META.start)} ngày nữa là bắt đầu (T2 14/12). Làm xong checklist chi phí trước nhé!`;
    else if (today > PLAN_META.end) status = "Đã hết 4 tuần. Xem lại phần chưa tick và luyện câu hỏi phỏng vấn.";
    else status = `Ngày ${daysBetween(PLAN_META.start, today) + 1}/28`;
  }

  return (
    <div className="grid">
      <Window title="README.TXT" className="span-2">
        <p className="kicker">
          {PLAN_META.written} · {PLAN_META.author}
        </p>
        <h2 className="h-pixel">{PLAN_META.title}</h2>
        <p className="lead">{PLAN_META.subtitle}</p>
        <p>{PLAN_META.goal}</p>
        <p className="muted">{PLAN_META.time}</p>
        <ProgressBar label="Tổng tiến độ" value={p.count(all)} total={all.length} />
      </Window>

      <Window title="HOM_NAY.EXE" accent="butter">
        <p className="kicker">{status || "…"}</p>
        {hit ? (
          <>
            <h3 className="h-pixel">
              Tuần {hit.week.n} · {hit.day.label}
              {hit.day.light && <span className="tag">nhẹ</span>}
            </h3>
            <p>
              <b>Học:</b> {hit.day.learn}
            </p>
            <p>
              <b>Làm:</b> {hit.day.build}
            </p>
            <Check k={dayKey(hit.day.id)}>Xong buổi hôm nay</Check>
            <p>
              <Link className="btn" href={`/week/${hit.week.n}`}>
                Mở tuần {hit.week.n} →
              </Link>
            </p>
          </>
        ) : (
          <p>
            <Link className="btn" href="/cost">
              Checklist chuẩn bị →
            </Link>
          </p>
        )}
      </Window>

      {WEEKS.map((w) => {
        const keys = weekKeys(w);
        return (
          <Link key={w.n} href={`/week/${w.n}`} className="weekcard">
            <div className="weekcard__n">0{w.n}</div>
            <div className="weekcard__range">{w.range}</div>
            <div className="weekcard__title">{w.title}</div>
            <dl>
              <dt>AWS + Go</dt>
              <dd>{w.aws}</dd>
              <dt>AI + agent</dt>
              <dd>{w.ai}</dd>
              <dt>Đầu ra</dt>
              <dd>{w.output}</dd>
            </dl>
            <ProgressBar value={p.count(keys)} total={keys.length} />
          </Link>
        );
      })}

      <Window title="NGUYEN_TAC.TXT" accent="lilac" className="span-2">
        <ol className="rules">
          {PLAN_META.principles.map((r) => (
            <li key={r.title}>
              <b>{r.title}:</b> {r.body}
            </li>
          ))}
        </ol>
      </Window>

      <Window title="PHAM_VI.TXT" accent="mint" className="span-all">
        <p>{PLAN_META.scope}</p>
      </Window>
    </div>
  );
}
