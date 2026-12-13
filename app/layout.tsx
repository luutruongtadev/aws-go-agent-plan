import type { Metadata } from "next";
import { VT323, Space_Mono } from "next/font/google";
import Nav from "@/components/Nav";
import "./globals.css";

const pixel = VT323({ weight: "400", subsets: ["latin", "vietnamese"], variable: "--font-pixel" });
const mono = Space_Mono({ weight: ["400", "700"], subsets: ["latin", "vietnamese"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "AWS + Go + AI agent · 4 tuần",
  description: "Kế hoạch 1 tháng: AWS + Go + AI agent, vừa học vừa làm, sẵn sàng phỏng vấn",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${pixel.variable} ${mono.variable}`}>
      <body>
        <div className="crt" aria-hidden />
        <div className="shell">
          <header className="masthead">
            <div className="marquee" aria-hidden>
              <span>
                ★ AWS ap-southeast-1 ★ Go + Gin ★ Claude qua Bedrock ★ MCP server ★ Agent loop + HITL ★ RAG ★ 14/12/2026 → 10/01/2027 ★ sẵn sàng phỏng vấn AI Tech Lead ★
              </span>
            </div>
            <h1 className="logo">
              <span className="logo__heart">♥</span> AWS + Go + AI agent <small>.exe</small>
            </h1>
            <Nav />
          </header>
          <main>{children}</main>
          <footer className="foot">
            made with ♥ for @Phương · tiến độ lưu trong trình duyệt (localStorage) · best viewed at 1024×768 :)
          </footer>
        </div>
      </body>
    </html>
  );
}
