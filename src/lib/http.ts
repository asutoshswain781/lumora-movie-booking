import { NextResponse } from "next/server";

export function ok<T>(data: T, status = 200) { return NextResponse.json({ data, error: null }, { status }); }
export function fail(message: string, status = 400) { return NextResponse.json({ data: null, error: message }, { status }); }
const hits = new Map<string, { count: number; reset: number }>();
export function rateLimited(key: string, limit = 12, windowMs = 60_000) {
  const now = Date.now(); let entry = hits.get(key);
  if (!entry || entry.reset < now) { entry = { count: 0, reset: now + windowMs }; hits.set(key, entry); }
  entry.count++;
  return entry.count > limit;
}
