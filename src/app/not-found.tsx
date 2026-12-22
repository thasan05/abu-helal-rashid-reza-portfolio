import Link from "next/link";

export default function NotFound() {
  return (
    <main className="site not-found wrap">
      <h1>Nothing built here</h1>
      <p>This page doesn&apos;t exist, or it has moved.</p>
      <Link href="/" className="button">Go to the home page</Link>
    </main>
  );
}
