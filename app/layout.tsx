import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google"; // Import standard fonts
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import Providers from "./providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

export const metadata: Metadata = {
  metadataBase: new URL("https://cactovea.com"),
  title: {
    default: "Cactovea | Premium Cactus Leather Bags - Sustainable Luxury",
    template: "%s | Cactovea",
  },
  description: "Shop premium cactus leather bags handcrafted in India. 100% vegan, sustainable luxury totes, satchels & accessories. Free shipping above ₹2,499.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Cactovea",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable} font-sans antialiased bg-background text-foreground`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Organization",
              name: "Cactovea",
              url: "https://cactovea.com",
              description: "Premium cactus leather bags. Sustainable luxury handcrafted in India.",
              contactPoint: {
                "@type": "ContactPoint",
                telephone: "+91-63752-81556",
                contactType: "customer service",
                email: "support@cactovea.com",
              },
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Cactovea",
              url: "https://cactovea.com",
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate: "https://cactovea.com/collections/all?q={search_term_string}",
                },
                "query-input": "required name=search_term_string",
              },
            }),
          }}
        />
        <Providers>
          {children}
          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}
