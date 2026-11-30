import Link from "next/link";
import Image from "next/image";
import { Star, Ticket } from "lucide-react";
type MovieWithGenres = { id: string; slug: string; title: string; posterUrl: string; status: "NOW_SHOWING" | "COMING_SOON"; genres: { name: string }[]; reviews?: { rating: number }[] };
export function MovieCard({ movie, compact=false }: { movie: MovieWithGenres; compact?: boolean }) {
  const rating=movie.reviews?.length?movie.reviews.reduce((a,r)=>a+r.rating,0)/movie.reviews.length:0;
  return <Link href={`/movie/${movie.slug}`} className={`group block min-w-0 ${compact?"w-[150px] sm:w-[180px]":""}`}>
    <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-white/[.07] bg-[#171a22]">
      <Image src={movie.posterUrl} alt={`${movie.title} poster`} width={600} height={900} unoptimized className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.045]" />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-3 pt-14 opacity-100 sm:opacity-0 sm:transition group-hover:opacity-100"><span className="gold-button flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold"><Ticket size={14}/> Book tickets</span></div>
      {movie.status==="COMING_SOON"&&<span className="absolute left-2 top-2 rounded-full border border-white/20 bg-black/60 px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest text-white">Coming soon</span>}
      <span className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-black/65 px-1.5 py-1 text-[10px] text-white"><Star size={11} className="fill-gold text-gold"/>{rating?rating.toFixed(1):"New"}</span>
    </div>
    <h3 className="mt-3 line-clamp-1 text-[14px] font-semibold text-white group-hover:text-gold">{movie.title}</h3>
    <p className="mt-1 line-clamp-1 text-[11px] text-white/45">{movie.genres.map(g=>g.name).join(" · ")}</p>
  </Link>
}
