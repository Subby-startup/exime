import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next"
const inter = Inter({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "RankFlix — Gamified Competitive Exam Prep",
  description:
    "Mobile-first Indian competitive exam learning platform with 6 interactive game modes for SSC, Railways, and State PCS.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "RankFlix",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#F97316",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      appearance={{
        variables: {
          colorPrimary: "#F97316",
          colorBackground: "#141417",
          colorInput: "#09090B",
          colorInputForeground: "#E2E8F0",
          colorForeground: "#E2E8F0",
          colorMutedForeground: "#94A3B8",
          colorDanger: "#EF4444",
          borderRadius: "1rem",
        },
        elements: {
          card: "border border-white/15 bg-[#141417] shadow-2xl",
          formButtonPrimary:
            "bg-[#F97316] hover:bg-orange-400 text-[#09090B] font-black",
          socialButtonsBlockButton:
            "border border-white/15 bg-[#09090B] text-[#E2E8F0] hover:border-[#EAB308]/50",
          footerActionLink: "text-[#EAB308] hover:text-[#F97316]",
        },
      }}
    >
      <html lang="en" className="dark">
        <body
          className={`${inter.className} min-h-[100dvh] bg-[#09090B] text-[#E2E8F0] antialiased`}
        >
          <Analytics/>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}