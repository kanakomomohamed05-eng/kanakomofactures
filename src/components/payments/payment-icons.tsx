import { Banknote, Building2, MoreHorizontal } from "lucide-react";
import type { AggregatorProvider, PaymentMethod } from "@/lib/types";
import { cn } from "@/lib/utils";

const BRAND_ICON_SRC: Partial<Record<PaymentMethod, { src: string; alt: string }>> = {
  orange_money: { src: "/icons/payments/orange-money.jpg", alt: "Orange Money" },
  wave: { src: "/icons/payments/wave.jpg", alt: "Wave" },
  moov_money: { src: "/icons/payments/moov-money.jpg", alt: "Moov Money (Mobicash)" },
  card: { src: "/icons/payments/visa-mastercard.jpg", alt: "Visa / Mastercard" },
  mtn_momo: { src: "/icons/payments/mtn-momo.jpg", alt: "MTN MoMo" },
};

/**
 * Payment method brand icon badges (real PNG app icons for Mobile Money & Visa/Mastercard,
 * neutral flat Lucide icons for Bank Transfer / Cash / Other).
 */
export function PaymentMethodIcon({
  method,
  size = "md",
  className,
}: {
  method: PaymentMethod;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const box =
    size === "sm"
      ? "size-5 rounded-[5px]"
      : size === "lg"
        ? "size-10 rounded-lg"
        : "size-9 rounded-lg";

  const brand = BRAND_ICON_SRC[method];
  if (brand) {
    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center overflow-hidden border border-line bg-white",
          box,
          className,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={brand.src}
          alt={brand.alt}
          className="size-full object-cover"
          loading="lazy"
        />
      </span>
    );
  }

  if (method === "bank_transfer") {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center border border-line bg-neutral-100 text-neutral-700",
          box,
          className,
        )}
      >
        <Building2 className={size === "sm" ? "size-3" : "size-4"} />
      </span>
    );
  }

  if (method === "cash") {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center justify-center border border-line bg-neutral-100 text-neutral-700",
          box,
          className,
        )}
      >
        <Banknote className={size === "sm" ? "size-3" : "size-4"} />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center border border-line bg-neutral-100 text-neutral-700",
        box,
        className,
      )}
    >
      <MoreHorizontal className={size === "sm" ? "size-3" : "size-4"} />
    </span>
  );
}

export function AggregatorBadge({ provider }: { provider: AggregatorProvider }) {
  if (provider === "paydunya") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-neutral-50 px-2 py-0.5 text-xs font-semibold text-neutral-900">
        <span className="size-2 rounded-full" style={{ backgroundColor: "#0EA5E9" }} />
        PayDunya
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-neutral-50 px-2 py-0.5 text-xs font-semibold text-neutral-900">
      <span className="size-2 rounded-full" style={{ backgroundColor: "#10B981" }} />
      CinetPay
    </span>
  );
}
