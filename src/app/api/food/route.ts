import {prisma} from "@/lib/prisma";import{ok}from"@/lib/http";
export async function GET(){return ok(await prisma.foodItem.findMany({where:{available:true},orderBy:[{category:"asc"},{pricePaise:"asc"}]}))}
