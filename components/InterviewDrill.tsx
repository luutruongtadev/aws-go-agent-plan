"use client";

import { useMemo, useState } from "react";
import { WEEKS, iqKey } from "@/lib/plan";
import { useProgress } from "@/lib/progress";
import { ProgressBar, QuestionCard, Window } from "./ui";

const ALL = WEEKS.flatMap((w) => w.interview.map((q, i) => ({ w: w.n, i, q, k: iqKey(w.n, i) })));

export default function InterviewDrill() {
  const p = useProgress();
  const [filter, setFilter] = useState<number | 0>(0);
  const [onlyTodo, setOnlyTodo] = useState(false);
  const [pick, setPick] = useState<(typeof ALL)[number] | null>(null);

  const list = useMemo(
    () => ALL.filter((x) => (filter ? x.w === filter : true)).filter((x) => (onlyTodo ? !p.done(x.k) : true)),
    [filter, onlyTodo, p],
  );

  return (
    <div className="stack">
      <Window title="RANDOM_QUESTION.EXE" accent="butter">
        <p className="muted">Bốc ngẫu nhiên một câu, bấm giờ 2 phút, nói to bằng tiếng Anh. Không nhìn ghi chú!</p>
        <button
          className="btn btn--big"
          onClick={() => setPick(list.length ? list[Math.floor(Math.random() * list.length)] : null)}
        >
          🎲 Bốc câu hỏi
        </button>
        {pick && (
          <div className="drill">
            <span className="tag">Tuần {pick.w}</span>
            <QuestionCard key={pick.k} idx={pick.i} k={pick.k} q={pick.q} />
          </div>
        )}
      </Window>

      <Window title="TAT_CA_CAU_HOI.DOC" accent="mint">
        <ProgressBar label="Đã luyện" value={p.count(ALL.map((x) => x.k))} total={ALL.length} />
        <div className="filters">
          {[0, ...WEEKS.map((w) => w.n)].map((n) => (
            <button key={n} className={`btn btn--sm ${filter === n ? "btn--on" : ""}`} onClick={() => setFilter(n)}>
              {n ? `Tuần ${n}` : "Tất cả"}
            </button>
          ))}
          <label className="inline">
            <input type="checkbox" checked={onlyTodo} onChange={(e) => setOnlyTodo(e.target.checked)} /> chỉ câu chưa xong
          </label>
        </div>
        {list.map((x) => (
          <div key={x.k}>
            <span className="tag tag--soft">Tuần {x.w}</span>
            <QuestionCard idx={x.i} k={x.k} q={x.q} />
          </div>
        ))}
        {!list.length && <p className="unlock">★ Hết câu! ★</p>}
      </Window>
    </div>
  );
}
