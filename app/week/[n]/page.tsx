import { notFound } from "next/navigation";
import WeekView from "@/components/WeekView";
import { WEEKS } from "@/lib/plan";

export function generateStaticParams() {
  return WEEKS.map((w) => ({ n: String(w.n) }));
}

export default async function Page({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params;
  const week = WEEKS.find((w) => String(w.n) === n);
  if (!week) notFound();
  return <WeekView n={week.n} />;
}
