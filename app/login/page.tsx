"use client"; import { useState } from "react"; import { useRouter } from "next/navigation"; import { sb } from "@/lib/supabase";
export default function Login(){
  const [e,setE]=useState(""),[pw,setPw]=useState(""),[msg,setMsg]=useState(""),[up,setUp]=useState(false); const r=useRouter();
  async function go(){ setMsg("");
    const res = up? await sb.auth.signUp({email:e,password:pw}) : await sb.auth.signInWithPassword({email:e,password:pw});
    if(res.error) return setMsg(res.error.message);
    if(up&&!res.data.session) return setMsg("Account created. Confirm your email, then sign in.");
    r.push("/dashboard"); }
  return <div className="card max-w-sm mx-auto space-y-3">
    <h1 className="text-2xl font-black">{up?"Create account":"Sign in"}</h1>
    <input className="inp" placeholder="Email" value={e} onChange={x=>setE(x.target.value)}/>
    <input className="inp" type="password" placeholder="Password (6+ characters)" value={pw} onChange={x=>setPw(x.target.value)}/>
    {msg&&<p className="text-sm text-red-700">{msg}</p>}
    <button className="btn w-full" onClick={go}>{up?"Create account":"Sign in"}</button>
    <button className="text-sm underline" onClick={()=>setUp(!up)}>{up?"I already have an account":"Create a new account"}</button>
  </div>;
}
