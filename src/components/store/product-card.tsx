import { ImageOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { StoreProductCard } from "@/server/services/catalog";
import { discountPercent } from "@/server/utils/money";
import { Price } from "./price";

export function ProductCard({ product }: { product: StoreProductCard }) {
  const image = product.images[0];
  const outOfStock = product.stock === 0;
  const percent = discountPercent(product);

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-xl hover:shadow-brand-600/10"
    >
      <div className="relative aspect-square bg-slate-50">
        {image ? (
          <Image
            src={image}
            alt={product.name}
            fill
            unoptimized
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-contain p-4 transition group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-300">
            <ImageOff className="size-10" />
          </div>
        )}
        {percent > 0 && !outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-600 px-2 py-0.5 text-xs font-semibold text-white">
            -{percent}%
          </span>
        )}
        {outOfStock && (
          <span className="absolute left-3 top-3 rounded-full bg-slate-900/80 px-2 py-0.5 text-xs font-medium text-white">
            Out of stock
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">{product.brand.name}</span>
        <h3 className="line-clamp-2 min-h-10 text-sm font-medium text-slate-800 group-hover:text-brand-600">
          {product.name}
        </h3>
        <div className="mt-auto pt-2">
          <Price price={product.price} salePrice={product.salePrice} />
          {!outOfStock && product.stock <= 3 && (
            <p className="mt-1.5 text-xs font-medium text-amber-600">Only {product.stock} left</p>
          )}
        </div>
      </div>
    </Link>
  );
}

export function ProductGrid({ products }: { products: StoreProductCard[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
