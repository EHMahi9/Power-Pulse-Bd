import type { Metadata } from "next";
import { Manrope, Inter, JetBrains_Mono, Noto_Sans_Bengali } from "next/font/google";
import { AppProviders } from "@/components/providers/AppProviders";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-manrope",
  display: "swap"
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap"
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap"
});

const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-bengali",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "https://power-pulse-bd.vercel.app"),
  title: {
    default: "PowerPulse BD — Bangladesh Energy, IPS & Solar ROI Platform",
    template: "%s | PowerPulse BD"
  },
  description:
    "Free BERC LT-A bill simulator, IPS backup runtime planner, 100% net-metering solar ROI calculator, and branded bilingual B2B proposal studio for Bangladesh.",
  openGraph: {
    title: "PowerPulse BD — Smart Energy & Solar Proposals for Bangladesh",
    description:
      "Simulate grid cuts, avoid BERC tariff slab shocks, plan IPS runtime, and generate bilingual solar EPC PDF proposals in minutes.",
    type: "website",
    locale: "en_US"
  },
  twitter: {
    card: "summary_large_image",
    title: "PowerPulse BD",
    description: "BERC LT-A bill simulator, IPS survival planner & B2B solar EPC proposal studio."
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${inter.variable} ${jetbrainsMono.variable} ${notoBengali.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[var(--solar)] selection:text-[#08162E]">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
