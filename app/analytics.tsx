"use client";

import { Analytics, type BeforeSendEvent } from "@vercel/analytics/next";

/**
 * Leaves out what a visit count doesn't need: which day of the diary was open, and
 * anything after the path, where Clerk sometimes puts a sign-in token.
 */
function withoutPrivateParts(event: BeforeSendEvent): BeforeSendEvent {
  const { origin, pathname } = new URL(event.url);
  return { ...event, url: origin + pathname.replace(/\d{4}-\d{2}-\d{2}/g, "[date]") };
}

/** Counts visits. What it collects is described on the privacy page; keep the two in step. */
export function VisitCounter() {
  return <Analytics beforeSend={withoutPrivateParts} />;
}
