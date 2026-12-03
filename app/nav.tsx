"use client"; import Link from "next/link"; import { useEffect,useState } from "react"; import { sb } from "@/lib/supabase";
export default function Nav(){
  const [email,setEmail]=useState<string|null>(null);
  useEffect(()=>{sb.auth.getSession().then(({data})=>setEmail(data.session?.user.email||null));
    const {data:l}=sb.auth.onAuthStateChange((_e,s)=>setEmail(s?.user.email||null));return()=>l.subscription.unsubscribe();},[]);
  return <nav className="border-b border-edge bg-white"><div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap gap-4 items-center">
    <Link href="/" className="font-black text-lg tracking-tight">Digital Heroes</Link>
    <span className="flex-1"/>
    {email?<><Link href="/dashboard">My orders</Link><Link href="/admin">Admin</Link>
      <button className="btn2" onClick={()=>sb.auth.signOut()}>Sign out</button></>:<Link className="btn2" href="/login">Sign in</Link>}
  </div></nav>;
}
