"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { WEEKS } from "@/lib/plan";

const LINKS = [
  { href: "/", label: "♥ Home" },
  ...WEEKS.map((w) => ({ href: `/week/${w.n}`, label: `Tuần ${w.n}` })),
  { href: "/interview", label: "Phỏng vấn" },
  { href: "/demo", label: "Demo" },
  { href: "/cost", label: "Chi phí" },
  { href: "/city", label: "City 3D" },
];

export default function Nav() {
  const path = usePathname();
  return (
    <nav className="nav">
      {LINKS.map((l) => (
        <Link key={l.href} href={l.href} className={`nav__tab ${path === l.href ? "nav__tab--on" : ""}`}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
