"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { WEEKS, checkKey, dayKey, iqKey, todayISO, weekKeys } from "@/lib/plan";
import { useProgress } from "@/lib/progress";
import { Check, ProgressBar, QuestionCard, Window } from "./ui";

export default function WeekView({ n }: { n: number }) {
  const w = WEEKS.find((x) => x.n === n)!;
  const p = useProgress();
  const [today, setToday] = useState("");
  useEffect(() => setToday(todayISO()), []);

  const checkKeys = w.checks.map((_, i) => checkKey(w.n, i));
  const allChecked = p.count(checkKeys) === checkKeys.length;
  const next = WEEKS.find((x) => x.n === n + 1);
  const prev = WEEKS.find((x) => x.n === n - 1);

  return (
    <div className="stack">
      <Window title={`TUAN_${w.n}.EXE — ${w.range}`}>
        <h2 className="h-pixel">
          Tuần {w.n}: {w.title}
        </h2>
        <p className="lead">{w.goal}</p>
        <div className="triple">
          <div>
            <b>AWS + Go</b>
            <p>{w.aws}</p>
          </div>
          <div>
            <b>AI + agent</b>
            <p>{w.ai}</p>
          </div>
          <div>
            <b>Đầu ra phỏng vấn</b>
            <p>{w.output}</p>
          </div>
        </div>
        <ProgressBar label="Tiến độ tuần" value={p.count(weekKeys(w))} total={weekKeys(w).length} />
      </Window>

      <Window title="LICH_HOC.XLS" accent="lilac">
        <div className="tablewrap">
          <table className="days">
            <thead>
              <tr>
                <th>✓</th>
                <th>Ngày</th>
                <th>Học và cấu hình</th>
                <th>Làm trong project</th>
              </tr>
            </thead>
            <tbody>
              {w.days.map((d) => {
                const k = dayKey(d.id);
                const cls = [
                  d.date === today ? "is-today" : "",
                  p.done(k) ? "is-done" : "",
                  d.light ? "is-light" : "",
                ].join(" ");
                return (
                  <tr key={d.id} className={cls}>
                    <td>
                      <Check k={k}>
                        <span className="sr-only">Xong {d.label}</span>
                      </Check>
                    </td>
                    <td className="days__date">
                      {d.label}
                      {d.date === today && <span className="tag">hôm nay</span>}
                      {d.light && <span className="tag tag--soft">nhẹ</span>}
                    </td>
                    <td>{d.learn}</td>
                    <td>{d.build}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Window>

      <Window title={`TU_KIEM_TRA_TUAN_${w.n}.TXT`} accent="butter">
        <p className="muted">Chỉ sang tuần sau khi đã tick hết.</p>
        <div className="checks">
          {w.checks.map((c, i) => (
            <Check key={i} k={checkKey(w.n, i)}>
              {c}
            </Check>
          ))}
        </div>
        {allChecked ? (
          <p className="unlock">★ ĐÃ MỞ KHÓA {next ? `TUẦN ${next.n}` : "VÒNG PHỎNG VẤN"} ★</p>
        ) : (
          <p className="locked">
            🔒 còn {checkKeys.length - p.count(checkKeys)} mục trước khi sang {next ? `tuần ${next.n}` : "phỏng vấn"}
          </p>
        )}
      </Window>

      <Window title={`GOC_PHONG_VAN_TUAN_${w.n}.DOC`} accent="mint">
        <p className="muted">Tập trả lời bằng tiếng Anh, mỗi câu tối đa 2 phút. Bấm ▶ để bấm giờ.</p>
        {w.interview.map((q, i) => (
          <QuestionCard key={i} idx={i} k={iqKey(w.n, i)} q={q} />
        ))}
      </Window>

      <div className="pager">
        {prev ? (
          <Link className="btn" href={`/week/${prev.n}`}>
            ← Tuần {prev.n}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link className="btn" href={`/week/${next.n}`}>
            Tuần {next.n} →
          </Link>
        ) : (
          <Link className="btn" href="/demo">
            6 kịch bản demo →
          </Link>
        )}
      </div>
    </div>
  );
}
