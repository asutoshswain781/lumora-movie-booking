import { prisma } from "@/lib/prisma";
import { MovieBrowser } from "@/components/movie-browser";
export const metadata={title:"Movies"};
export default async function MoviesPage(){const genres=await prisma.genre.findMany({select:{name:true},orderBy:{name:"asc"}}).catch(()=>[]);return <MovieBrowser genres={genres.map(g=>g.name)}/>}
