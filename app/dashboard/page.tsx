"use client"; import { useEffect,useState } from "react"; import Link from "next/link";
import { sb,api } from "@/lib/supabase"; import { inr } from "@/lib/pricing";
export default function Dash(){
  const [user,setUser]=useState<any>(null),[orders,setOrders]=useState<any[]>([]),[ready,setReady]=useState(false);
  async function load(){
    const {data:s}=await sb.auth.getSession(); setUser(s.session?.user||null); setReady(true); if(!s.session) return;
    const {data}=await sb.from("orders").select("*, products(name,slug), proofs(*)").order("created_at",{ascending:false}); setOrders(data||[]); }
  useEffect(()=>{load();},[]);
  async function act(order_id:string,action:string){
    const note= action==="change"? prompt("What should change?")||"" : undefined; if(action==="change"&&!note) return;
    await api("/api/proof",{method:"POST",body:JSON.stringify({order_id,action,note})}); load(); }
  function receipt(o:any){
    const html=`<h2>Receipt</h2><p>Order ${o.id}<br>${o.products.name} x ${o.qty}<br>Total (tax incl.): ${inr(o.total)}<br>Date: ${new Date(o.created_at).toDateString()}</p>`;
    const u=URL.createObjectURL(new Blob([html],{type:"text/html"})); window.open(u); }
  if(!ready) return <p>Loading…</p>;
  if(!user) return <p>Please <Link className="underline" href="/login">sign in</Link> to see your orders.</p>;
  return <div className="space-y-4"><h1 className="text-3xl font-black">My orders</h1><p className="text-sm">{user.email} · {orders.length} orders</p>
    {!orders.length&&<p>No orders yet. <Link className="underline" href="/">Configure your first product.</Link></p>}
    {orders.map(o=>{ const ps=[...o.proofs].sort((a:any,b:any)=>b.version-a.version); const last=ps[0];
      return <div key={o.id} className="card space-y-2">
        <div className="flex flex-wrap justify-between gap-2"><b>{o.products.name} × {o.qty}</b><span className="uppercase text-xs font-bold bg-ink text-paper px-2 py-1 rounded">{o.status}</span></div>
        <p className="text-sm">{o.config.w}×{o.config.h} mm · {o.config.material} · {inr(o.total)} · {new Date(o.created_at).toLocaleDateString()}</p>
        <p className="text-sm">Proofs: {ps.map((p:any)=>`v${p.version} (${p.status.replace("_"," ")})`).join(", ")}{last?.note?` · Your note: ${last.note}`:""}</p>
        <div className="flex flex-wrap gap-2">
          {last?.status==="pending"&&<><button className="btn" onClick={()=>act(o.id,"approve")}>Approve proof v{last.version}</button><button className="btn2" onClick={()=>act(o.id,"change")}>Request changes</button></>}
          <Link className="btn2" href={`/designer?order=${o.id}`}>Revise design</Link>
          <Link className="btn2" href={`/designer?order=${o.id}&reorder=1`} onClick={async e=>{e.preventDefault(); const res=await api("/api/order",{method:"POST",body:JSON.stringify({slug:o.products.slug,...o.config,qty:o.qty,design:last.design})}); if(res.ok) load();}}>Reorder in one click</Link>
          <button className="btn2" onClick={()=>receipt(o)}>Receipt</button></div></div>;})}
  </div>;
}
