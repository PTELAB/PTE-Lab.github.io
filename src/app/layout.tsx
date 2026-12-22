import type { Metadata } from "next";
import { Sora, Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "PTE LAB — Practice Smarter. Score Higher.", template: "%s · PTE LAB" },
  description: "Free, private, 100% local PTE Academic preparation platform with AI question generation, mock exams and performance analytics.",
  icons: [{ rel: "icon", url: "/icon.svg", type: "image/svg+xml" }],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${sora.variable} ${inter.variable} font-sans`}>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('ptelab-theme');var d=t?t==='dark':true;document.documentElement.classList.toggle('dark',d)}catch(e){document.documentElement.classList.add('dark')}` }} />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
