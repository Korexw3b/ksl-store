import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70svh] max-w-xl flex-col items-start justify-center px-5 pb-nav pt-[var(--header-h)]">
      <p className="label text-cobalt">Error 404</p>
      <h1 className="font-display mt-3 text-[clamp(3rem,18vw,6rem)]">Not <span className="text-outline">found</span></h1>
      <p className="mt-4 text-[15px] text-steel">This page or product isn&apos;t available — it may have moved or sold out.</p>
      <ButtonLink href="/shop" className="mt-8">Back to the shop</ButtonLink>
    </div>
  );
}
