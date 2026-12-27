"use client";

import Link from "next/link";
import { Doodle } from "./doodles";
import { useOwner } from "./use-owner";

/** A hand-cut sticker with the owner's drawing on it. Set its size with a class. */
export function Badge({ doodle, className = "" }: { doodle?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={`badge grid shrink-0 place-items-center bg-[#ffd05c] text-[#17237a] ${className}`}
    >
      {doodle !== undefined && <Doodle month={doodle} />}
    </span>
  );
}

export function BadgeLink({ doodle }: { doodle?: number }) {
  return (
    <Link
      href="/deardiary/me"
      aria-label="Your page"
      data-tip="Your page"
      className="rounded-full transition-[rotate,scale] duration-300 outline-offset-3 hover:scale-108 hover:rotate-8"
    >
      <Badge doodle={doodle} className="size-12 sm:size-14" />
      <span className="thumb-label">You</span>
    </Link>
  );
}

export function OwnerBadge() {
  return <BadgeLink doodle={useOwner()?.owner.doodle} />;
}
