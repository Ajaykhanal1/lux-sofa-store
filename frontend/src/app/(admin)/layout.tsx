import { AlertProvider } from "@/components/ui/alert-modal";

export const metadata = {
  title: "Admin Panel | Lux Sofa",
  description: "Admin dashboard for Lux Sofa",
};

export default function AdminRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="admin-theme min-h-screen bg-[#ebf4f5]">
      <AlertProvider>{children}</AlertProvider>
    </div>
  );
}
