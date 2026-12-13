"use client";

import { DEMOS, demoKey } from "@/lib/plan";
import { useProgress } from "@/lib/progress";
import { Check, ProgressBar, Window } from "./ui";

export default function Demo() {
  const p = useProgress();
  const keys = DEMOS.map((_, i) => demoKey(i));
  return (
    <div className="stack">
      <Window title="6_KICH_BAN_DEMO.PPT" accent="lilac">
        <p className="muted">
          Chạy trên stack sạch. Với mỗi kịch bản, chỉ ra nguyên nhân bằng đúng công cụ: lịch sử execution, Logs Insights, trace, DLQ.
        </p>
        <ProgressBar label="Kịch bản chạy được" value={p.count(keys)} total={keys.length} />
        <ol className="demos">
          {DEMOS.map((d, i) => (
            <li key={i}>
              <Check k={demoKey(i)}>{d}</Check>
              <textarea
                className="qcard__note"
                rows={2}
                placeholder="Công cụ dùng để chứng minh / ghi chú…"
                value={p.note(`note:${demoKey(i)}`)}
                onChange={(e) => p.setNote(`note:${demoKey(i)}`, e.target.value)}
              />
            </li>
          ))}
        </ol>
      </Window>
    </div>
  );
}
