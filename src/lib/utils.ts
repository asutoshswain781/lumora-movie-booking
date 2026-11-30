import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) { return clsx(inputs); }
export function formatINR(paise: number) { return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(paise / 100); }
export function dateLabel(date: Date | string, options?: Intl.DateTimeFormatOptions) { return new Intl.DateTimeFormat("en-IN", options ?? { weekday: "short", day: "numeric", month: "short" }).format(new Date(date)); }
