import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signupSchema } from "@/lib/validators";
import { fail,ok,rateLimited } from "@/lib/http";
export async function POST(request:Request){const ip=request.headers.get("x-forwarded-for")?.split(",")[0]??"local";if(rateLimited(`signup:${ip}`,5))return fail("Too many sign-up attempts. Try again in a minute.",429);let body:unknown;try{body=await request.json()}catch{return fail("Invalid request body.")};const parsed=signupSchema.safeParse(body);if(!parsed.success)return fail(parsed.error.issues[0]?.message??"Invalid sign-up details.");const{email,name,password}=parsed.data;if(await prisma.user.findUnique({where:{email}}))return fail("An account with this email already exists.",409);const user=await prisma.user.create({data:{name,email,passwordHash:await bcrypt.hash(password,12)}});return ok({id:user.id,email:user.email,name:user.name},201)}
