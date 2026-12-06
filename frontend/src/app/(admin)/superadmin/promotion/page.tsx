import Link from "next/link";

const promoLinks = [
  { href: "/superadmin/promotion/flash-sale", label: "Flash Sale", desc: "Manage products featured in the flash sale." },
  { href: "/superadmin/promotion/promo-codes", label: "Promo Codes", desc: "Manage discount codes and promotions." },
];

export default function PromotionPage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-800">Promotion</h1>
        <p className="text-sm text-slate-500 mt-1">Manage flash sale and promo codes.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {promoLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block bg-white rounded-lg border border-slate-200 p-6 hover:border-slate-300 hover:shadow-sm transition-all"
          >
            <h2 className="text-lg font-semibold text-slate-800">{item.label}</h2>
            <p className="text-sm text-slate-500 mt-2">{item.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
