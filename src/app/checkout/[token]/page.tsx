import {CheckoutFlow} from "@/components/checkout-flow";
export const metadata={title:"Checkout"};
export default async function CheckoutPage({params}:{params:Promise<{token:string}>}){const{token}=await params;return <CheckoutFlow token={token}/>}
