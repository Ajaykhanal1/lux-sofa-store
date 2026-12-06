"use client";

import { DealsAdmin } from "@/components/admin/deals-admin";

export default function FlashSaleAdminPage() {
  return <DealsAdmin endpoint="/admin/flash-sale" label="Flash Sale" />;
}
