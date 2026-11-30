import {SeatPicker} from "@/components/seat-picker";
export const metadata={title:"Choose seats"};
export default async function BookPage({params}:{params:Promise<{showId:string}>}){const{showId}=await params;return <SeatPicker showId={showId}/>}
