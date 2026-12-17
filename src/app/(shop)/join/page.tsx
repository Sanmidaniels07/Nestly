import type { Metadata } from "next";
import { Suspense } from "react";

import { OG_BASE, OG_IMAGE, SITE_NAME } from "@/src/lib/site";
import JoinPage from "./join-page";

// nestlyapp.site/join?invite=CODE - where a vendor lands from an invite a
// customer (or the Nestly team) sent them. Personal links, so never indexed.
const title = `Sell on ${SITE_NAME} - your customers pay safely`;
const description = "Open your shop in about 2 minutes. Customers pay through a secure checkout and you get paid once they receive their order. Free to open.";

export const metadata: Metadata = {
  title,
  description,
  robots: { index: false, follow: false },
  openGraph: { ...OG_BASE, title, description, url: "/join", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
};

export default function Page() {
  return (
    <Suspense>
      <JoinPage />
    </Suspense>
  );
}
