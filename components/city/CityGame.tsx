"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { CATALOG, BY_ID } from "@/lib/city/catalog";
import { useCity, type Tool } from "@/lib/city/store";

const Scene = dynamic(() => import("./Scene"), {
  ssr: false,
  loading: () => <div className="city-loading">đang dựng đảo…</div>,
});

const TOOLS: { id: Tool; icon: string; label: string; key: string; hint: string }[] = [
  { id: "place", icon: "🏗️", label: "Xây", key: "1", hint: "Chọn dịch vụ ở kho, bấm vào ô trống để xây" },
  { id: "connect", icon: "🔌", label: "Nối", key: "2", hint: "Bấm công trình A rồi công trình B để nối dây" },
  { id: "select", icon: "🔍", label: "Xem", key: "3", hint: "Bấm công trình để xem thông tin" },
  { id: "delete", icon: "🧨", label: "Phá", key: "4", hint: "Bấm công trình hoặc dây để xóa" },
];

export default function CityGame() {
  const { nodes, edges, tool, placing, setTool, setPlacing, rotate, undo, redo, clear, past, future, selected, connectFrom } =
    useCity();
  const cost = nodes.reduce((sum, n) => sum + BY_ID[n.type].monthly, 0);
  const sel = nodes.find((n) => n.id === selected);
  const hint = connectFrom ? "Chọn công trình đích để nối… (Esc để hủy)" : TOOLS.find((t) => t.id === tool)?.hint;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      const s = useCity.getState();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        return e.shiftKey ? s.redo() : s.undo();
      }
      const t = TOOLS.find((x) => x.key === e.key);
      if (t) return s.setTool(t.id);
      if (e.key === "q" || e.key === "Q") s.rotate(-1);
      if (e.key === "e" || e.key === "E") s.rotate(1);
      if (e.key === "Escape") s.setTool(s.tool);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="city">
      <div className="city__sky" aria-hidden />
      <Scene />

      {/* top bar */}
      <div className="hud hud--top">
        <div className="hud__group">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              className={`hud__tool ${tool === t.id ? "hud__tool--on" : ""}`}
              onClick={() => setTool(t.id)}
              title={`${t.label} (${t.key})`}
            >
              <span className="hud__ico">{t.icon}</span>
              {t.label}
              <kbd>{t.key}</kbd>
            </button>
          ))}
        </div>
        <div className="hud__group">
          <button className="hud__icon" onClick={() => rotate(-1)} title="Xoay trái (Q)">⟲</button>
          <button className="hud__icon" onClick={() => rotate(1)} title="Xoay phải (E)">⟳</button>
          <button className="hud__icon" onClick={undo} disabled={!past.length} title="Undo (Ctrl+Z)">↶</button>
          <button className="hud__icon" onClick={redo} disabled={!future.length} title="Redo (Ctrl+Shift+Z)">↷</button>
          <button className="hud__icon" onClick={clear} disabled={!nodes.length} title="Dọn đảo">🧹</button>
        </div>
      </div>

      {/* service dock */}
      <div className="hud hud--dock">
        <div className="hud__title">Kho dịch vụ</div>
        {CATALOG.map((s) => (
          <button
            key={s.id}
            className={`dock__item ${tool === "place" && placing === s.id ? "dock__item--on" : ""}`}
            onClick={() => setPlacing(s.id)}
            title={s.blurb}
            style={{ ["--accent" as string]: s.color }}
          >
            <span className="dock__icon">{s.icon}</span>
            <span className="dock__name">{s.name}</span>
            <span className="dock__cost">${s.monthly}</span>
          </button>
        ))}
      </div>

      {/* stats */}
      <div className="hud hud--stats">
        <div className="stat">
          <span className="stat__label">Hóa đơn / tháng</span>
          <span className="stat__value">${cost.toLocaleString()}</span>
        </div>
        <div className="stat__row">
          <span>🏢 {nodes.length}</span>
          <span>🔌 {edges.length}</span>
        </div>
        <small>mô hình dạy học, không phải giá thật</small>
      </div>

      {/* info */}
      {sel && tool === "select" && (
        <div className="hud hud--info" style={{ ["--accent" as string]: BY_ID[sel.type].color }}>
          <div className="info__head">
            <span className="dock__icon">{BY_ID[sel.type].icon}</span>
            <b>{BY_ID[sel.type].name}</b>
          </div>
          <p>{BY_ID[sel.type].blurb}</p>
          <div className="info__meta">
            ~${BY_ID[sel.type].monthly}/tháng · {edges.filter((e) => e.from === sel.id || e.to === sel.id).length} kết nối
          </div>
        </div>
      )}

      <div className="hud hud--hint">
        {hint}
        <span className="hud__dim"> · chuột phải: kéo · cuộn: zoom · Q/E: xoay</span>
      </div>
    </div>
  );
}
