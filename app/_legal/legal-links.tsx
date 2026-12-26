import Link from "next/link";

export function LegalLinks() {
  return (
    <nav aria-label="Legal" className="flex gap-6">
      <Link href="/privacy" className="py-1 underline-offset-4 hover:underline">
        Privacy
      </Link>
      <Link href="/terms" className="py-1 underline-offset-4 hover:underline">
        Terms
      </Link>
    </nav>
  );
}
