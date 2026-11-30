import{ProfileForm}from"@/components/profile-form";
export const metadata={title:"Your profile"};
export default function ProfilePage(){return <div className="shell max-w-4xl py-12"><p className="text-[10px] uppercase tracking-[.25em] text-gold">Your Lumora account</p><h1 className="mt-2 text-3xl font-semibold">Profile</h1><p className="mt-2 text-sm text-white/45">Keep your details current and set your preferred city.</p><div className="mt-8"><ProfileForm/></div></div>}
