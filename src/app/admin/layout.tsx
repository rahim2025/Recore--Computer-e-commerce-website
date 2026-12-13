import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "ReCore Admin", template: "%s · ReCore Admin" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return children;
}
