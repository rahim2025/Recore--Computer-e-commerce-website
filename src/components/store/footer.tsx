import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { BrandWordmark } from "@/components/brand/brand";
import { site } from "@/lib/site";
import { CopyrightYear } from "./copyright-year";

const shopLinks = [
  { href: "/search", label: "All products" },
  { href: "/cart", label: "Your cart" },
  { href: "/account", label: "My account" },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1.4fr]">
        <div>
          <BrandWordmark height={44} />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-500">
            {site.tagline}. Find the right hardware and take your setup to the next level.
          </p>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-900">Shop</p>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-500">
            {shopLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition hover:text-brand-600">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-semibold text-slate-900">Visit or call us</p>
          <ul className="mt-4 space-y-3 text-sm text-slate-500">
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-brand-600" />
              <a href={site.phoneHref} className="transition hover:text-brand-600">
                {site.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-600" />
              <span>{site.address}</span>
            </li>
            <li>
              <a
                href={site.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-brand-600 transition hover:text-brand-700"
              >
                Find us on Facebook <ArrowUpRight className="size-4" />
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-100 py-4 text-center text-xs text-slate-400">
        © <CopyrightYear /> ReCore. All rights reserved.
      </div>
    </footer>
  );
}
