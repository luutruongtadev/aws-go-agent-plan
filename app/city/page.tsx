import type { Metadata } from "next";
import CityGame from "@/components/city/CityGame";

export const metadata: Metadata = { title: "AWS City Builder" };

export default function CityPage() {
  return (
    <>
      <h2 className="city__title">AWS City Builder</h2>
      <p className="city__sub">Bạn là Solutions Architect: dựng kiến trúc AWS trên đảo, nối dây và xem dữ liệu chạy.</p>
      <CityGame />
    </>
  );
}
