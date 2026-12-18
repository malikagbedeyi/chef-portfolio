import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70svh] max-w-2xl flex-col items-center justify-center px-6 pb-20 pt-32 text-center">
      <p className="eyebrow">Page not found</p>
      <h1 className="mt-4 text-5xl sm:text-6xl">This table isn&apos;t set.</h1>
      <p className="mt-5 max-w-md text-muted">The page you&apos;re looking for may have moved, or it isn&apos;t on the menu any more. Let&apos;s get you back to something delicious.</p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">Back to the home page</Link>
        <Link href="/menus" className="btn btn-secondary">See the menus</Link>
      </div>
    </div>
  );
}
