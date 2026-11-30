import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
export default withAuth(function middleware(request){const token=request.nextauth.token;if(request.nextUrl.pathname.startsWith("/admin")&&token?.role!=="ADMIN")return NextResponse.redirect(new URL(token?"/":"/login?next=/admin",request.url));return NextResponse.next()},{pages:{signIn:"/login"},callbacks:{authorized:({token})=>!!token}});
export const config={matcher:["/admin","/admin/:path*","/book","/book/:path*","/checkout","/checkout/:path*","/my-bookings","/my-bookings/:path*","/booking/:path*","/profile","/profile/:path*","/watchlist","/watchlist/:path*"]};
