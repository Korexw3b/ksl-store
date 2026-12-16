import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-svh place-items-center bg-ink px-6 text-white">
      <div>
        <p className="label text-cobalt">Error 404</p>
        <h1 className="font-display mt-3 text-7xl">Not found</h1>
        <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-cobalt px-6 text-[13px] font-bold uppercase tracking-wider">Back to KSL</Link>
      </div>
    </div>
  );
}
