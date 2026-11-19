import type { Metadata } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { QueryProvider } from "@/components/query-provider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Mohamed Ayman Salem — Software Engineer | Backend & AI Engineer",
    template: "%s · Mohamed Ayman Salem",
  },
  description:
    "Software Engineer building reliable backend systems, intelligent applications, and AI-powered products. Python, FastAPI, RAG, and production-grade deployments.",
  keywords: [
    "Mohamed Ayman Salem",
    "Software Engineer",
    "Backend Engineer",
    "AI Engineer",
    "Python",
    "FastAPI",
    "RAG",
    "LangChain",
    "Machine Learning",
    "Egypt",
  ],
  authors: [{ name: "Mohamed Ayman Salem" }],
  creator: "Mohamed Ayman Salem",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "Mohamed Ayman Salem — Software Engineer | Backend & AI Engineer",
    description:
      "Software Engineer building reliable backend systems, intelligent applications, and AI-powered products.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mohamed Ayman Salem — Software Engineer | Backend & AI Engineer",
    description:
      "Software Engineer building reliable backend systems, intelligent applications, and AI-powered products.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrains.variable} antialiased font-sans`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <QueryProvider>
            {children}
            <Toaster />
            <SonnerToaster position="bottom-right" richColors closeButton />
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
