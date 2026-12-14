"use client";

import dynamic from "next/dynamic";
import { CATALOG, BY_ID } from "@/lib/city/catalog";
import { useCity, type Tool } from "@/lib/city/store";

const Scene = dynamic(() => import("./Scene"), {
  ssr: false,
  loading: () => <div className="city-loading">đang dựng đảo…</div>,
});

const TOOLS: { id: Tool; label: string; hint: string }[] = [
  { id: "place", label: "Đặt", hint: "Chọn dịch vụ rồi bấm vào ô trên đảo" },
  { id: "connect", label: "Nối dây", hint: "Bấm khối A rồi khối B" },
  { id: "delete", label: "Xóa", hint: "Bấm khối hoặc dây để xóa" },
  { id: "select", label: "Xem", hint: "Bấm khối để xem thông tin" },
];

export default function CityGame() {
  const { nodes, edges, tool, placing, setTool, setPlacing, rotate, undo, redo, clear, past, future, selected, connectFrom } =
    useCity();
  const cost = nodes.reduce((sum, n) => sum + BY_ID[n.type].monthly, 0);
  const sel = nodes.find((n) => n.id === selected);
  const hint = TOOLS.find((t) => t.id === tool)?.hint;

  return (
    <div className="city">
      <aside className="city__side">
        <h3 className="city__h">Kho dịch vụ</h3>
        <div className="city__palette">
          {CATALOG.map((s) => (
            <button
              key={s.id}
              className={`city__svc ${tool === "place" && placing === s.id ? "city__svc--on" : ""}`}
              onClick={() => setPlacing(s.id)}
              title={s.blurb}
            >
              <span className="city__chip" style={{ background: s.color }} />
              <span>{s.name}</span>
              <small>${s.monthly}</small>
            </button>
          ))}
        </div>
        <h3 className="city__h">Hóa đơn ước tính</h3>
        <div className="city__bill">
          ${cost}
          <small>/tháng · mô hình dạy học</small>
        </div>
        <div className="city__stat">
          {nodes.length} khối · {edges.length} dây
        </div>
      </aside>

      <section className="city__stage">
        <div className="city__bar">
          {TOOLS.map((t) => (
            <button key={t.id} className={`city__btn ${tool === t.id ? "city__btn--on" : ""}`} onClick={() => setTool(t.id)}>
              {t.label}
            </button>
          ))}
          <span className="city__sep" />
          <button className="city__btn" onClick={() => rotate(-1)} title="Xoay trái">⟲</button>
          <button className="city__btn" onClick={() => rotate(1)} title="Xoay phải">⟳</button>
          <button className="city__btn" onClick={undo} disabled={!past.length}>Undo</button>
          <button className="city__btn" onClick={redo} disabled={!future.length}>Redo</button>
          <button className="city__btn" onClick={clear} disabled={!nodes.length}>Dọn đảo</button>
        </div>
        <div className="city__canvas">
          <Scene />
          <div className="city__hint">
            {connectFrom ? "Chọn khối đích để nối…" : hint} · kéo chuột phải/giữa để di chuyển, cuộn để zoom
          </div>
          {sel && tool === "select" && (
            <div className="city__info">
              <b>{BY_ID[sel.type].name}</b>
              <p>{BY_ID[sel.type].blurb}</p>
              <small>~${BY_ID[sel.type].monthly}/tháng</small>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
