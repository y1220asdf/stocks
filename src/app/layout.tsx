import type { Metadata, Viewport } from "next";
import { PwaStatus } from "@/components/PwaControls";
import { LanguageProvider } from "@/components/LanguageProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "白股精 — AI × 股市學習遊戲",
  description: "5 個關卡，從「股票是什麼」一路到讀懂投顧報告！每題答完立刻看解析，答錯的題目自動收進錯題紀錄。",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: { capable: true, title: "白股精", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#faf8f3",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body>
        <LanguageProvider>
          <PwaStatus />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
