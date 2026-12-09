import type { Category } from "@/data/modules";

// Simple line icons for the topic tiles. Decorative, so hidden from screen readers.
export default function CategoryIcon({ id }: { id: Category | "all" }) {
  const common = {
    width: 56,
    height: 56,
    viewBox: "0 0 64 64",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 3,
    "aria-hidden": true,
  } as const;

  switch (id) {
    case "boards":
      return (
        <svg {...common}>
          <rect x="18" y="18" width="28" height="28" />
          <path d="M24 8v10M40 8v10M24 46v10M40 46v10M8 24h10M8 40h10M46 24h10M46 40h10" />
        </svg>
      );
    case "wireless":
      return (
        <svg {...common}>
          <path d="M8 24q24-20 48 0M18 36q14-12 28 0" />
          <circle cx="32" cy="48" r="4" />
        </svg>
      );
    case "displays":
      return (
        <svg {...common}>
          <rect x="6" y="14" width="52" height="36" />
          <path d="M14 26h24M14 36h36" />
        </svg>
      );
    case "storage":
      return (
        <svg {...common}>
          <path d="M18 8h20l10 10v38H18z" />
          <path d="M26 8v12M32 8v12M38 8v12" />
        </svg>
      );
    case "audio":
      return (
        <svg {...common}>
          <path d="M10 26h10l14-12v36L20 38H10z" />
          <path d="M42 24q6 8 0 16M48 18q12 14 0 28" />
        </svg>
      );
    case "power":
      return (
        <svg {...common}>
          <rect x="10" y="20" width="40" height="24" />
          <path d="M54 28v8M32 22l-7 11h12l-7 9" />
        </svg>
      );
    case "inputs":
      return (
        <svg {...common}>
          <rect x="14" y="14" width="36" height="36" rx="4" />
          <circle cx="32" cy="32" r="10" />
          <path d="M24 8v6M40 8v6M24 50v6M40 50v6" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="10" y="10" width="18" height="18" />
          <rect x="36" y="10" width="18" height="18" />
          <rect x="10" y="36" width="18" height="18" />
          <rect x="36" y="36" width="18" height="18" />
        </svg>
      );
  }
}
