import { prisma } from "@/lib/prisma";import {ok} from "@/lib/http";
export async function GET(){return ok(await prisma.city.findMany({orderBy:{name:"asc"}}))}
