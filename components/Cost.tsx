"use client";

import { useRef, useState } from "react";
import { COST_CHECKS, COST_NOTE, costKey } from "@/lib/plan";
import { useProgress } from "@/lib/progress";
import { Check, ProgressBar, Window } from "./ui";

export default function Cost() {
  const p = useProgress();
  const keys = COST_CHECKS.map((_, i) => costKey(i));
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");

  const download = () => {
    const blob = new Blob([p.exportJSON()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "aws-go-agent-progress.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="stack">
      <Window title="CHI_PHI_VA_DON_DEP.TXT" accent="butter">
        <p className="lead">{COST_NOTE}</p>
        <ProgressBar label="Đã thiết lập" value={p.count(keys)} total={keys.length} />
        <div className="checks">
          {COST_CHECKS.map((c, i) => (
            <Check key={i} k={costKey(i)}>
              {c}
            </Check>
          ))}
        </div>
        <pre className="term">
{`# cuối mỗi buổi
$ aws cloudformation delete-stack --stack-name onboarding-ecs --region ap-southeast-1
$ aws cloudformation wait stack-delete-complete --stack-name onboarding-ecs --region ap-southeast-1`}
        </pre>
      </Window>

      <Window title="SAVE_GAME.DAT" accent="mint">
        <p className="muted">Tiến độ và ghi chú lưu trong trình duyệt này. Xuất file để sao lưu hoặc chuyển máy.</p>
        <div className="filters">
          <button className="btn" onClick={download}>
            💾 Xuất JSON
          </button>
          <button className="btn" onClick={() => file.current?.click()}>
            📂 Nhập JSON
          </button>
          <button
            className="btn btn--danger"
            onClick={() => {
              if (confirm("Xóa toàn bộ tiến độ và ghi chú?")) {
                p.reset();
                setMsg("Đã xóa.");
              }
            }}
          >
            ✖ Reset
          </button>
          <input
            ref={file}
            type="file"
            accept="application/json"
            hidden
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                p.importJSON(await f.text());
                setMsg("Đã nhập tiến độ.");
              } catch {
                setMsg("File không hợp lệ.");
              }
              e.target.value = "";
            }}
          />
        </div>
        {msg && <p className="kicker">{msg}</p>}
      </Window>
    </div>
  );
}
