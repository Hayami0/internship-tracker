import type { Metadata, Viewport } from "next";
import { Overpass } from "next/font/google";
import { cookies } from "next/headers";
import { parseTheme, THEME_COOKIE } from "@/lib/theme";
import "./globals.css";

const overpass = Overpass({ variable: "--font-overpass", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Internship tracker", template: "%s | Internship tracker" },
  robots: { index: false, follow: false },
};

// Colours the browser's own bar on phones to match the top of the page.
export const viewport: Viewport = { themeColor: "#5a2a82" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
  return (
    <html
      lang="en"
      data-theme={theme}
      className={`${overpass.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
