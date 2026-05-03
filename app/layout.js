import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import Navbar from "@/components/layout/Navbar";
import ReactQueryProvider from "@/components/providers/ReactQueryProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "SportsFeed.",
  description: "Your personalised sports tracker",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full w-full flex flex-col bg-background text-foreground" suppressHydrationWarning>
        {/* Runs before page renders — prevents flash of wrong theme */}
        <Script id="theme-init" strategy="beforeInteractive">
          {`
            try {
              const t = localStorage.getItem('theme-preference');
              const theme = t ? JSON.parse(t).state?.theme : 'dark';
              document.documentElement.classList.toggle('dark', theme !== 'light');
            } catch(e) {
              document.documentElement.classList.add('dark');
            }
          `}
        </Script>
        <ReactQueryProvider>
          <Navbar />
          <main className="flex-1">
            {children}
          </main>
        </ReactQueryProvider>
      </body>
    </html>
  );
}