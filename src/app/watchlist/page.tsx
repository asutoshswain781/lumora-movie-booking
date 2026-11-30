import{WatchlistGrid}from"@/components/watchlist-grid";
export const metadata={title:"Watchlist"};
export default function WatchlistPage(){return <div className="shell py-12"><p className="text-[10px] uppercase tracking-[.25em] text-gold">For another night</p><h1 className="mt-2 text-3xl font-semibold">Your watchlist</h1><p className="mt-2 text-sm text-white/45">Movies you want to come back to.</p><div className="mt-8"><WatchlistGrid/></div></div>}
