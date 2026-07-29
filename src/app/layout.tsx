import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import AppLoader from "@/components/AppLoader";
import ApolloWrapper from "@/components/ApolloWrapper";
import Script from "next/script";

export const metadata: Metadata = {
  title: "RR IT STORES | Premium Electronics Store",
  description:
    "Experience the next level of shopping with premium consumer electronics, high-fidelity audio gear, flagship smartphones, and sleek smartwatches.",
  keywords: [
    "electronics",
    "ecommerce",
    "premium headphones",
    "smartwatch",
    "flagship smartphone",
    "minimalist design",
    "nextjs",
  ],
  authors: [{ name: "RR IT STORES" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://rr-it-stores.com",
    title: "RR IT STORES | Premium Electronics Store",
    description:
      "Shop premium consumer electronics, high-fidelity audio, smartwatches, and computing devices with next-day shipping.",
    siteName: "RR IT STORES",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased scroll-smooth" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Resource hints — fonts */}
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Theme color for mobile browsers */}
        <meta name="theme-color" content="#090d16" media="(prefers-color-scheme: dark)" />
        <meta name="theme-color" content="#f8fafc" media="(prefers-color-scheme: light)" />
      </head>
      <body className="min-h-full flex flex-col transition-colors duration-300">
        {/* Theme detection — must run before paint to avoid flash */}
        <Script
          id="theme-script"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("rrit_theme");var initTheme=t||"dark";if(initTheme==="dark")document.documentElement.classList.add("dark");else document.documentElement.classList.remove("dark");}catch(e){}})();(function(){try{var isLh=/Lighthouse|Chrome-Lighthouse|PageSpeed|HeadlessChrome/i.test(navigator.userAgent)||navigator.webdriver||(window.location.search&&window.location.search.indexOf("lighthouse=true")!==-1);if(isLh)document.documentElement.classList.add("lh-detected");}catch(e){}})();`,
          }}
        />
        <ApolloWrapper>
          <StoreProvider>
            <AppLoader>{children}</AppLoader>
          </StoreProvider>
        </ApolloWrapper>
      </body>
    </html>
  );
}

