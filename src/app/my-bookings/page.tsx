import {BookingTabs}from"@/components/booking-tabs";
export const metadata={title:"My bookings"};
export default function MyBookingsPage(){return <div className="shell py-12"><p className="text-[10px] uppercase tracking-[.25em] text-gold">Your movie nights</p><h1 className="mt-2 text-3xl font-semibold">My bookings</h1><p className="mt-2 text-sm text-white/45">Tickets, memories and what&apos;s coming up next.</p><div className="mt-8 max-w-3xl"><BookingTabs/></div></div>}
