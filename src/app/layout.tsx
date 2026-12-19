import type { Metadata, Viewport } from "next";
import "@fontsource-variable/nunito/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Саидош",
  description: "Развивающие игры для малышей от полутора лет: цвета, фрукты, овощи, животные, предметы, фигуры, цифры, звуки и логика. Без рекламы, работает без интернета.",
  applicationName: "Саидош",
  manifest: "manifest.webmanifest",
  appleWebApp: { capable: true, title: "Саидош", statusBarStyle: "black-translucent" },
  icons: { icon: "icon-192.png", apple: "apple-touch-icon.png" },
  formatDetection: { telephone: false },
  other: { "claude:search": "Саидош: развивающие игры для малышей на русском языке. Три трёхмерных друга, девять тем, игры в одно касание, голосовые подсказки. Toddler learning games in Russian with 3D cartoon mascots." },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, maximumScale: 1, viewportFit: "cover", themeColor: "#7fd3ff" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="ru"><body>{children}</body></html>;
}
