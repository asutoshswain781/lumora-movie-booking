import { prisma } from "@/lib/prisma";
import { ok, fail } from "@/lib/http";
import { z } from "zod";

const querySchema=z.object({q:z.string().max(100).optional(),genre:z.string().max(40).optional(),language:z.enum(["ENGLISH","HINDI","KANNADA","TAMIL","TELUGU","MALAYALAM"]).optional(),format:z.enum(["TWO_D","THREE_D","IMAX"]).optional(),rating:z.coerce.number().min(0).max(5).optional(),status:z.enum(["NOW_SHOWING","COMING_SOON"]).optional(),sort:z.enum(["popularity","release"]).default("popularity")});
export async function GET(request:Request){
  const params=Object.fromEntries(new URL(request.url).searchParams.entries());const parsed=querySchema.safeParse(params);if(!parsed.success)return fail("Invalid movie filters.");
  const {q,genre,language,format,rating,status,sort}=parsed.data;
  const movies=await prisma.movie.findMany({where:{...(q?{title:{contains:q}}:{}),...(genre?{genres:{some:{name:genre}}}:{}),...(language?{languages:{some:{language}}}:{}),...(status?{status}:{}),...(format?{shows:{some:{format}}}:{})},include:{genres:true,languages:true,reviews:{select:{rating:true}}},orderBy:sort==="release"?{releaseDate:"desc"}:{popularity:"desc"},take:60});
  return ok(movies.filter(movie=>!rating||movie.reviews.some(review=>review.rating>=rating)));
}
