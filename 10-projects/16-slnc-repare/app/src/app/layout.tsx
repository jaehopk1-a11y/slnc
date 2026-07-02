import type { Metadata } from "next";
import { Nav } from "@/components/nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "SL&C 주방설비 AS",
  description: "매장 주방설비 AS 접수·관리 대시보드",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body
        className="flex h-full min-h-screen bg-background text-foreground"
        style={{
          fontFamily:
            "'Segoe UI','Malgun Gothic',system-ui,-apple-system,sans-serif",
        }}
      >
        <Nav />
        <main className="min-w-0 flex-1 overflow-y-auto px-8 py-7">
          <div className="mx-auto w-full max-w-5xl">{children}</div>
        </main>
      </body>
    </html>
  );
}
