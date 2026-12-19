import type { Metadata } from "next";
import localFont from "next/font/local";
import { Providers } from "@/components/Providers";
import { AppShell } from "@/components/shell/AppShell";
import "./globals.css";

// Self-hosted variable fonts (SIL OFL, see app/fonts/LICENSE-*.txt). They used to come from
// next/font/google, which fetches from Google at dev-server start and made the CI e2e job flaky.
const body = localFont({
  variable: "--font-body",
  display: "swap",
  src: [{ path: "./fonts/SchibstedGrotesk-latin.woff2", weight: "400 800", style: "normal" }],
});
const code = localFont({
  variable: "--font-code",
  display: "swap",
  src: [{ path: "./fonts/JetBrainsMono-latin.woff2", weight: "100 800", style: "normal" }],
});

export const metadata: Metadata = {
  openGraph: {
    title: "Vidura",
    description: "Read the fine print of an IPO. Vidura finds the risks in an offer document and shows the page each one came from.",
    images: [{ url: "/images/og.webp", width: 1200, height: 630, alt: "Stacks of printed prospectuses on a desk with a city skyline at dawn behind them." }],
    type: "website",
  },
  twitter: { card: "summary_large_image", images: ["/images/og.webp"] },
  title: { default: "Vidura", template: "%s · Vidura" },
  description:
    "Read the fine print of an IPO. Vidura finds the risks in an offer document and shows the page each one came from.",
};

// Runs before first paint so there is no flash of the wrong theme.
const THEME_SCRIPT = `try{var s=JSON.parse(localStorage.getItem("vd_ui")||localStorage.getItem("fs_ui")||"null");var t=s&&s.state&&s.state.theme;if(!t){t="light"}document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${body.variable} ${code.variable} h-full`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
