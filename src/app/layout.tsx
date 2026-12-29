import type { Metadata, Viewport } from "next";
import { Inter, Manrope, Poppins, Rubik } from "next/font/google";
import "@/styles/bootstrap.min.css";
import "@/styles/font-icons.css";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "@/styles/homelengo-styles.css";
import "@/styles/theme-overrides.css";
import { getDraftRevision, getPublishedRevision, readDb } from "@/lib/store";
import { isCmsDraftMode } from "@/lib/auth";
import { FONT_FAMILY_MAP, RADIUS_SCALE_MAP } from "@/lib/format";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const rubik = Rubik({
  subsets: ["latin"],
  variable: "--font-rubik",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Intentionally omits maximum-scale=1 to comply with WCAG 2.1 AA zoom requirements
};

export async function generateMetadata(): Promise<Metadata> {
  const db = readDb();
  const isDraft = await isCmsDraftMode();
  const revision = isDraft ? getDraftRevision(db) : getPublishedRevision(db);
  const seo = revision.seoDefaults;

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
    title: {
      default: seo.siteTitle,
      template: seo.titleTemplate || "%s | Homelengo",
    },
    description: seo.metaDescription,
    keywords: seo.keywords,
    openGraph: {
      title: seo.siteTitle,
      description: seo.metaDescription,
      images: seo.ogImageUrl ? [{ url: seo.ogImageUrl }] : [],
      type: "website",
    },
    robots: {
      index: seo.robotsIndex,
      follow: seo.robotsIndex,
    },
    icons: {
      icon: "/images/logo/favicon.png",
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const db = readDb();
  const isDraft = await isCmsDraftMode();
  const revision = isDraft ? getDraftRevision(db) : getPublishedRevision(db);
  const theme = revision.themeTokens;
  const radius = RADIUS_SCALE_MAP[theme.borderRadiusScale] ?? RADIUS_SCALE_MAP.rounded;

  const cssVars = {
    "--hl-primary": theme.primaryColor,
    "--hl-primary-hover": theme.primaryHoverColor,
    "--hl-primary-soft": theme.primarySoftColor,
    "--hl-on-surface": theme.onSurfaceColor,
    "--hl-surface": theme.surfaceColor,
    "--hl-accent": theme.accentColor,
    "--hl-font-heading": FONT_FAMILY_MAP[theme.headingFont] ?? FONT_FAMILY_MAP.Manrope,
    "--hl-font-body": FONT_FAMILY_MAP[theme.bodyFont] ?? FONT_FAMILY_MAP.Rubik,
    "--hl-radius-card": radius.card,
    "--hl-radius-btn": radius.button,
    "--hl-radius-section": radius.section,
  } as React.CSSProperties;

  return (
    <html
      lang="en"
      dir={theme.rtlEnabled ? "rtl" : "ltr"}
      className={`${manrope.variable} ${rubik.variable} ${poppins.variable} ${inter.variable}`}
      style={cssVars}
      suppressHydrationWarning
    >
      <body className={theme.rtlEnabled ? "rtl" : ""} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
