import { cn } from "@/lib/cn";
import { discountPercent, effectivePrice, formatPrice } from "@/server/utils/money";

type Props = {
  price: number;
  salePrice: number | null;
  size?: "md" | "lg";
};

export function Price({ price, salePrice, size = "md" }: Props) {
  const percent = discountPercent({ price, salePrice });
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className={cn("font-semibold text-slate-900", size === "lg" ? "text-3xl" : "text-base")}>
        {formatPrice(effectivePrice({ price, salePrice }))}
      </span>
      {percent > 0 && (
        <>
          <span className={cn("text-slate-400 line-through", size === "lg" ? "text-lg" : "text-sm")}>
            {formatPrice(price)}
          </span>
          <span className="rounded-md bg-rose-50 px-1.5 py-0.5 text-xs font-semibold text-rose-600">
            -{percent}%
          </span>
        </>
      )}
    </div>
  );
}
