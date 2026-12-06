import { DealsPage } from "@/components/shop/deals-page";

export const metadata = {
  title: "Flash Sale | Lux Sofa",
  description: "Limited-time deals on sofas, beds and furniture at Lux Sofa Nepal.",
  alternates: { canonical: "/flash-sale" },
};

export const revalidate = 60;

export default function FlashSalePage() {
  return (
    <DealsPage
      title="Flash Sale"
      description="Limited-time deals with amazing discounts"
      endpoint="/api/flash-sale"
    />
  );
}
