import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/http";
import { z } from "zod";
const schema=z.object({city:z.string().min(2).max(60).default("Bengaluru"),date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/)});
export async function GET(request:Request,{params}:{params:Promise<{slug:string}>}){
 const parsed=schema.safeParse(Object.fromEntries(new URL(request.url).searchParams));if(!parsed.success)return fail("Invalid showtime filters.");const{slug}=await params;const{city,date}=parsed.data;const start=new Date(`${date}T00:00:00+05:30`);const end=new Date(start.getTime()+86400000);
 const now=new Date();const shows=await prisma.show.findMany({where:{movie:{slug},startTime:{gte:start,lt:end},screen:{cinema:{city:{name:city}}}},include:{screen:{include:{seats:{select:{id:true}},cinema:{include:{city:true}}}},seatHolds:{where:{OR:[{bookingId:{not:null}},{expiresAt:{gt:now}}]},select:{id:true}}},orderBy:{startTime:"asc"}});
 return ok(shows.map(show=>{const occupied=show.seatHolds.length,capacity=show.screen.seats.length;return{...show,availability:occupied>=capacity?"SOLD_OUT":capacity&&occupied/capacity>=.75?"FILLING_FAST":"AVAILABLE"}}));
}
