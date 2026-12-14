import { create } from "zustand";
import type { ServiceId } from "./catalog";

export const GRID = 12;

export type CityNode = { id: string; type: ServiceId; x: number; z: number };
export type CityEdge = { id: string; from: string; to: string };
export type Tool = "place" | "connect" | "delete" | "select";
type Snapshot = { nodes: CityNode[]; edges: CityEdge[] };

type State = Snapshot & {
  tool: Tool;
  placing: ServiceId | null;
  connectFrom: string | null;
  selected: string | null;
  rot: number;
  past: Snapshot[];
  future: Snapshot[];
  setTool: (t: Tool) => void;
  setPlacing: (s: ServiceId | null) => void;
  place: (x: number, z: number) => void;
  clickNode: (id: string) => void;
  removeEdge: (id: string) => void;
  rotate: (d: 1 | -1) => void;
  undo: () => void;
  redo: () => void;
  clear: () => void;
  load: (s: Snapshot) => void;
};

let seq = 1;
const uid = (p: string) => `${p}${Date.now().toString(36)}${seq++}`;
const snap = (s: State): Snapshot => ({ nodes: s.nodes, edges: s.edges });
const commit = (s: State): Partial<State> => ({ past: [...s.past.slice(-49), snap(s)], future: [] });

export const useCity = create<State>((set, get) => ({
  nodes: [],
  edges: [],
  tool: "place",
  placing: "ec2",
  connectFrom: null,
  selected: null,
  rot: 0,
  past: [],
  future: [],

  setTool: (tool) => set({ tool, connectFrom: null, selected: null }),
  setPlacing: (placing) => set({ placing, tool: placing ? "place" : get().tool, connectFrom: null }),

  place: (x, z) => {
    const s = get();
    if (s.tool !== "place" || !s.placing) return;
    if (x < 0 || z < 0 || x >= GRID || z >= GRID) return;
    if (s.nodes.some((n) => n.x === x && n.z === z)) return;
    set({ ...commit(s), nodes: [...s.nodes, { id: uid("n"), type: s.placing, x, z }] });
  },

  clickNode: (id) => {
    const s = get();
    if (s.tool === "delete") {
      set({
        ...commit(s),
        nodes: s.nodes.filter((n) => n.id !== id),
        edges: s.edges.filter((e) => e.from !== id && e.to !== id),
      });
    } else if (s.tool === "connect") {
      if (!s.connectFrom) return set({ connectFrom: id });
      if (s.connectFrom === id) return set({ connectFrom: null });
      const dup = s.edges.some(
        (e) => (e.from === s.connectFrom && e.to === id) || (e.from === id && e.to === s.connectFrom),
      );
      if (dup) return set({ connectFrom: null });
      set({ ...commit(s), edges: [...s.edges, { id: uid("e"), from: s.connectFrom, to: id }], connectFrom: null });
    } else if (s.tool === "select") {
      set({ selected: id });
    }
  },

  removeEdge: (id) => {
    const s = get();
    if (s.tool !== "delete") return;
    set({ ...commit(s), edges: s.edges.filter((e) => e.id !== id) });
  },

  rotate: (d) => set((s) => ({ rot: (s.rot + d + 4) % 4 })),

  undo: () => {
    const s = get();
    const prev = s.past[s.past.length - 1];
    if (!prev) return;
    set({ ...prev, past: s.past.slice(0, -1), future: [snap(s), ...s.future], connectFrom: null });
  },
  redo: () => {
    const s = get();
    const next = s.future[0];
    if (!next) return;
    set({ ...next, past: [...s.past, snap(s)], future: s.future.slice(1), connectFrom: null });
  },
  clear: () => {
    const s = get();
    if (!s.nodes.length) return;
    set({ ...commit(s), nodes: [], edges: [], connectFrom: null });
  },
  load: (sn) => set({ ...commit(get()), nodes: sn.nodes, edges: sn.edges, connectFrom: null }),
}));
