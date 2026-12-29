export function formatPrice(amount: number, currency = "USD", pricePeriod?: "TOTAL" | "MONTH" | "YEAR") {
  const formatted = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);

  if (pricePeriod === "MONTH") return `${formatted}/mo`;
  if (pricePeriod === "YEAR") return `${formatted}/yr`;
  return formatted;
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat("en-US").format(n);
}

export function formatDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

export function formatRelativeTime(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(iso);
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function calculateMortgage({
  homePrice,
  downPayment,
  interestRate,
  loanYears,
  annualPropertyTax = 0,
}: {
  homePrice: number;
  downPayment: number;
  interestRate: number;
  loanYears: number;
  annualPropertyTax?: number;
}) {
  const principal = Math.max(0, homePrice - downPayment);
  const monthlyRate = interestRate / 100 / 12;
  const totalPayments = Math.max(1, loanYears * 12);
  let principalAndInterest = 0;

  if (monthlyRate === 0) {
    principalAndInterest = principal / totalPayments;
  } else {
    principalAndInterest =
      (principal * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments))) /
      (Math.pow(1 + monthlyRate, totalPayments) - 1);
  }

  const monthlyTax = annualPropertyTax / 12;
  return {
    loanAmount: principal,
    principalAndInterest,
    monthlyTax,
    totalMonthly: principalAndInterest + monthlyTax,
    totalInterest: Math.max(0, principalAndInterest * totalPayments - principal),
  };
}

export const HOME_VARIANT_META: Record<
  string,
  { label: string; tagline: string; headerVariant: "standard" | "overlay" | "compact-search"; showFooter: boolean; previewImage: string }
> = {
  HOME_01: {
    label: "Homepage 01 — Classic Marketplace",
    tagline: "Centered hero slider, animated headline, tabbed Rent/Sale search, full showcase.",
    headerVariant: "standard",
    showFooter: true,
    previewImage: "/images/slider/slider-5-1.jpg",
  },
  HOME_02: {
    label: "Homepage 02 — Modern Agency",
    tagline: "Split hero with vertical thumbnail slider, categories, masonry city grid.",
    headerVariant: "standard",
    showFooter: true,
    previewImage: "/images/slider/slider-2.jpg",
  },
  HOME_03: {
    label: "Homepage 03 — Discovery Portal",
    tagline: "Full-width editorial hero slider, dual listing carousels, split testimonials.",
    headerVariant: "standard",
    showFooter: true,
    previewImage: "/images/slider/slider-5-3.jpg",
  },
  HOME_04: {
    label: "Homepage 04 — Map-First Explorer",
    tagline: "Interactive clustered property map hero, services KPI strip, partner banner.",
    headerVariant: "standard",
    showFooter: true,
    previewImage: "/images/banner/banner-property-1.jpg",
  },
  HOME_05: {
    label: "Homepage 05 — Luxury Overlay",
    tagline: "Transparent header over immersive dark hero slider with floating filter bar.",
    headerVariant: "overlay",
    showFooter: true,
    previewImage: "/images/slider/slider-5.jpg",
  },
  HOME_06: {
    label: "Homepage 06 — Instant Map App",
    tagline: "Compact search popup header, horizontal category strip, split map & grid (no footer).",
    headerVariant: "compact-search",
    showFooter: false,
    previewImage: "/images/home/house-1.jpg",
  },
};

export const FONT_FAMILY_MAP: Record<string, string> = {
  Manrope: "var(--font-manrope), 'Manrope', sans-serif",
  Rubik: "var(--font-rubik), 'Rubik', sans-serif",
  Poppins: "var(--font-poppins), 'Poppins', sans-serif",
  Inter: "var(--font-inter), 'Inter', sans-serif",
};

export const RADIUS_SCALE_MAP: Record<string, { card: string; button: string; section: string }> = {
  sharp: { card: "6px", button: "6px", section: "10px" },
  rounded: { card: "16px", button: "99px", section: "30px" },
  pill: { card: "24px", button: "99px", section: "36px" },
};
