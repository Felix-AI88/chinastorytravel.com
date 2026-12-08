import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center bg-rice px-6 text-center">
      <div>
        <p className="eyebrow">404</p>
        <h1 className="mt-2 text-[40px]">This page took a wrong turn</h1>
        <p className="mt-3 text-ink/70">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <div className="mt-6 flex justify-center gap-3"><Link href="/" className="btn-primary">Home</Link><Link href="/china-tours" className="btn-outline">China tours</Link></div>
      </div>
    </main>
  );
}
