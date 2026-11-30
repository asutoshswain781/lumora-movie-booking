import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { MovieCard } from "@/components/movie-card";
import { formatINR } from "@/lib/utils";
import { HeroCarousel } from "@/components/hero-carousel";

export default async function HomePage() {
  const [featuredMovies,nowShowing,comingSoon,genres]=await Promise.all([
    prisma.movie.findMany({where:{status:"NOW_SHOWING"},orderBy:{popularity:"desc"},include:{genres:true,reviews:true},take:4}).catch(()=>[]),
    prisma.movie.findMany({where:{status:"NOW_SHOWING"},orderBy:{popularity:"desc"},include:{genres:true,reviews:true},take:8}).catch(()=>[]),
    prisma.movie.findMany({where:{status:"COMING_SOON"},orderBy:{releaseDate:"asc"},include:{genres:true,reviews:true},take:6}).catch(()=>[]),
    prisma.genre.findMany({take:12,orderBy:{name:"asc"}}).catch(()=>[])
  ]);
  return <div>
    <HeroCarousel movies={featuredMovies}/>
    <section className="shell py-12"><div className="mb-6 flex items-end justify-between"><div><p className="text-[10px] uppercase tracking-[.25em] text-gold">Find your story</p><h2 className="mt-2 text-xl font-semibold">Explore by genre</h2></div><Link href="/movies" className="flex items-center gap-2 text-xs text-white/55 hover:text-gold">All movies <ArrowRight size={14}/></Link></div><div className="scrollbar-hide flex gap-2 overflow-x-auto pb-2">{(genres.length?genres:[{id:"a",name:"Action"},{id:"b",name:"Drama"},{id:"c",name:"Comedy"},{id:"d",name:"Thriller"},{id:"e",name:"Romance"}]).map(g=><Link key={g.id} href={`/movies?genre=${encodeURIComponent(g.name)}`} className="shrink-0 rounded-full border border-white/10 bg-white/[.025] px-5 py-2.5 text-sm text-white/70 transition hover:border-gold/50 hover:text-gold">{g.name}</Link>)}</div></section>
    <section id="now-showing" className="shell py-6"><div className="mb-7 flex items-end justify-between"><div><p className="text-[10px] uppercase tracking-[.25em] text-gold">Big screen, bigger feelings</p><h2 className="mt-2 text-2xl font-semibold">Now showing</h2></div><Link href="/movies?status=NOW_SHOWING" className="text-xs text-white/55 hover:text-gold">View all →</Link></div>{nowShowing.length?<div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:grid-cols-5">{nowShowing.slice(0,5).map(m=><MovieCard key={m.id} movie={m}/>)}</div>:<div className="card rounded-2xl p-8 text-sm text-white/50">Movie line-up is being updated. Check back shortly.</div>}</section>
    <section className="shell py-14"><div className="mb-7 flex items-end justify-between"><div><p className="text-[10px] uppercase tracking-[.25em] text-gold">Coming to a screen near you</p><h2 className="mt-2 text-2xl font-semibold">Coming soon</h2></div><Link href="/movies?status=COMING_SOON" className="text-xs text-white/55 hover:text-gold">View all →</Link></div><div className="scrollbar-hide flex gap-5 overflow-x-auto pb-4">{comingSoon.length?comingSoon.map(m=><MovieCard key={m.id} movie={m} compact/>):<p className="text-sm text-white/45">New releases announced soon.</p>}</div></section>
    <section className="shell pb-12"><div className="relative overflow-hidden rounded-3xl border border-gold/15 bg-gradient-to-r from-[#201b12] via-[#17150f] to-[#12151d] px-7 py-9 sm:flex sm:items-center sm:justify-between sm:px-10"><div><p className="text-[10px] uppercase tracking-[.25em] text-gold">Your night, your way</p><h2 className="mt-2 text-2xl font-semibold">Make room for movie magic.</h2><p className="mt-2 max-w-lg text-sm text-white/55">Choose your seats, add a little something, and let the story begin.</p></div><Link href="/movies" className="gold-button mt-6 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold sm:mt-0">Find a movie <ArrowRight size={15}/></Link></div></section>
    <div className="sr-only">Tickets from {formatINR(25000)}</div>
  </div>
}
