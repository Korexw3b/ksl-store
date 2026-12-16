import { AdminNav } from "@/components/admin/admin-nav";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AdminNav />
      <main className="mx-auto max-w-3xl px-4 pb-10 pt-5">{children}</main>
    </>
  );
}
