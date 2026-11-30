"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { Clapperboard, ChevronDown, Menu, Search, UserRound, X, Sun, Moon } from "lucide-react";
const cities = ["Bengaluru", "Mumbai", "Delhi"];
export function SiteHeader() {
  const { data: session } = useSession(); const [city,setCity]=useState("Bengaluru"); const [open,setOpen]=useState(false); const [light,setLight]=useState(false);
  useEffect(()=>{setCity(localStorage.getItem("lumora-city")||"Bengaluru");const saved=localStorage.getItem("lumora-theme")==="light";setLight(saved);document.documentElement.classList.toggle("light",saved)},[]);
  function toggleTheme(){const next=!light;setLight(next);localStorage.setItem("lumora-theme",next?"light":"dark");document.documentElement.classList.toggle("light",next)}
  return <header className="sticky top-0 z-50 border-b border-white/[.06] bg-[#090b10]/85 backdrop-blur-xl">
    <div className="shell flex h-[72px] items-center justify-between gap-5">
      <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight text-white"><span className="grid h-9 w-9 place-items-center rounded-xl bg-gold text-[#17130b]"><Clapperboard size={19}/></span><span className="text-xl">Lumora</span></Link>
      <nav className="hidden items-center gap-8 text-sm text-white/65 md:flex"><Link className="hover:text-white" href="/movies">Movies</Link><Link className="hover:text-white" href="/cinemas">Cinemas</Link><Link className="hover:text-white" href="/my-bookings">My bookings</Link></nav>
      <div className="flex items-center gap-2">
        <label className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[.035] px-3 py-2 text-xs text-white/70 sm:flex"><span className="sr-only">City</span><select className="max-w-[105px] cursor-pointer bg-transparent text-inherit outline-none" value={city} onChange={e=>{setCity(e.target.value);localStorage.setItem("lumora-city",e.target.value)}}>{cities.map(c=><option className="bg-[#12151d]" key={c}>{c}</option>)}</select><ChevronDown size={13}/></label>
        <Link href="/movies" aria-label="Search movies" className="grid h-10 w-10 place-items-center rounded-full text-white/70 hover:bg-white/5 hover:text-white"><Search size={18}/></Link>
        <button onClick={toggleTheme} aria-label="Toggle light theme" className="hidden h-10 w-10 place-items-center rounded-full text-white/60 hover:bg-white/5 sm:grid">{light?<Moon size={17}/>:<Sun size={17}/>}</button>
        {session?.user ? <div className="hidden items-center gap-2 sm:flex"><Link href={session.user.role==="ADMIN"?"/admin":"/profile"} className="grid h-10 w-10 place-items-center rounded-full border border-white/10 text-white/75"><UserRound size={17}/></Link><button onClick={()=>signOut()} className="text-xs text-white/55 hover:text-white">Sign out</button></div> : <Link href="/login" className="gold-button hidden rounded-full px-5 py-2.5 text-sm font-semibold sm:inline-flex">Sign in</Link>}
        <button aria-label="Open menu" onClick={()=>setOpen(v=>!v)} className="grid h-10 w-10 place-items-center rounded-full text-white md:hidden">{open?<X size={19}/>:<Menu size={19}/>}</button>
      </div>
    </div>
    {open&&<div className="shell grid gap-3 border-t border-white/10 py-4 text-sm text-white/75 md:hidden"><Link onClick={()=>setOpen(false)} href="/movies">Movies</Link><Link onClick={()=>setOpen(false)} href="/cinemas">Cinemas</Link><Link onClick={()=>setOpen(false)} href="/my-bookings">My bookings</Link><Link href={session?"/profile":"/login"}>{session?"My profile":"Sign in / create account"}</Link></div>}
  </header>
}
