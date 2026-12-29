import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#fbf6f3",
};

export const metadata: Metadata = {
  title: "Sakhi — your body speaks. Sakhi listens.",
  description:
    "The AI-powered companion connecting menstrual cycle, maternal care, and mental wellness into one seamless system.",
  icons: {
    icon: [
      { url: "/icon.png?v=6", type: "image/png" },
      { url: "/favicon.ico?v=6" },
    ],
    shortcut: "/icon.png?v=6",
    apple: "/apple-icon.png?v=6",
  },
  keywords: [
    "women's health",
    "menstrual cycle",
    "maternal care",
    "mental wellness",
    "AI health companion",
    "Bharat",
  ],
  openGraph: {
    title: "Sakhi — your body speaks. Sakhi listens.",
    description:
      "The AI-powered companion connecting menstrual cycle, maternal care, and mental wellness.",
    type: "website",
  },
};

import { Providers } from "@/components/Providers";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Install before hydration so a missing layout bundle can recover once.
            Restrict automatic reloads to the public landing page. */}
        <script dangerouslySetInnerHTML={{ __html: `
          if (location.pathname === "/") {
            function retryChunk(event) {
              const script = event.target;
              const failure = event.reason || event.error;
              const chunk = script && script.tagName === "SCRIPT" &&
                script.src.startsWith(location.origin + "/_next/static/chunks/");
              if (!chunk && (!failure || failure.name !== "ChunkLoadError")) return;
              if (location.pathname !== "/" || !navigator.onLine) return;
              try {
                const key = "sakhi-chunk-retry";
                if (Date.now() - Number(sessionStorage.getItem(key)) < 60000) return;
                sessionStorage.setItem(key, String(Date.now()));
                location.reload();
              } catch {}
            }
            window.addEventListener("error", retryChunk, true);
            window.addEventListener("unhandledrejection", retryChunk);
          }
        ` }} />
        <link rel="icon" href="/icon.png?v=6" type="image/png" />
        <link rel="shortcut icon" href="/icon.png?v=6" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-icon.png?v=6" />
        {/* Geist + Instrument Serif via Google Fonts (self-host in production) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&family=Noto+Sans+Oriya:wght@400;500;600;700&family=Pacifico&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
