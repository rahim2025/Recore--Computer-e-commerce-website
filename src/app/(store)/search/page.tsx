import { Boxes, Search } from "lucide-react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Breadcrumbs } from "@/components/store/breadcrumbs";
import { ListingHeader } from "@/components/store/listing-header";
import { ProductListing } from "@/components/store/product-listing";
import { storeListQuerySchema } from "@/server/validation/catalog";

export const metadata: Metadata = { title: "Search" };
export const instant = false;

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  // Results depend on the live catalog; mark the render as request-time before any database call.
  await connection();
  const query = storeListQuerySchema.parse(await searchParams);

  return (
    <>
      <Breadcrumbs items={[{ label: "Search" }]} />
      <ListingHeader
        icon={query.q ? Search : Boxes}
        title={query.q ? `Results for “${query.q}”` : "All products"}
        description={query.q ? "Matching names, SKUs and brands" : "Everything in the shop"}
      />
      <ProductListing basePath="/search" query={query} />
    </>
  );
}
