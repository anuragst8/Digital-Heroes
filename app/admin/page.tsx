"use client"; import { useEffect,useState } from "react"; import { api } from "@/lib/supabase"; import { inr } from "@/lib/pricing";
export default function Admin(){
  const [d,setD]=useState<any>(null),[err,setErr]=useState(""),[f,setF]=useState(""),[qs,setQs]=useState(""),[showArch,setShowArch]=useState(false);
  async function load(){ const r=await api("/api/admin"); const j=await r.json(); if(!r.ok) return setErr("Admin access required. Sign in with an admin account."); setD(j); }
  useEffect(()=>{load();},[]);
  async function patch(b:any){ await api("/api/admin",{method:"PATCH",body:JSON.stringify(b)}); load(); }
  async function dl(path:string,init?:any){ const r=await api(path,init); if(!r.ok){alert((await r.json()).error);return;}
    const cd=r.headers.get("content-disposition")||""; const a=document.createElement("a"); a.href=URL.createObjectURL(await r.blob()); a.download=(/filename="(.+)"/.exec(cd)||[])[1]||"file.pdf"; a.click(); }
  async function merge(id:string,file:File){ dl("/api/csv",{method:"POST",body:JSON.stringify({order_id:id,csv:await file.text()})}); }
  if(err) return <p className="text-red-700">{err}</p>; if(!d) return <p>Loading…</p>;
  const orders=d.orders.filter((o:any)=>(!f||o.status===f)&&o.archived===showArch&&(!qs||(o.profiles?.email+o.products.name+o.id).toLowerCase().includes(qs.toLowerCase())));
  const paid=d.orders.reduce((a:number,o:any)=>a+Number(o.total),0); const byDiv:any={}; d.orders.forEach((o:any)=>byDiv[o.products.division]=(byDiv[o.products.division]||0)+1);
  return <div className="space-y-4"><h1 className="text-3xl font-black">Production</h1>
    <div className="grid grid-cols-3 gap-3"><div className="card"><b className="text-2xl">{d.orders.length}</b><br/>orders</div><div className="card"><b className="text-2xl">{inr(paid)}</b><br/>revenue</div>
      <div className="card text-xs">{Object.entries(byDiv).map(([k,v])=><div key={k}>{k}: {v as number}</div>)}</div></div>
    <div className="flex flex-wrap gap-2"><input className="inp max-w-xs" placeholder="Search customer, product, id" value={qs} onChange={e=>setQs(e.target.value)}/>
      <select className="inp max-w-[10rem]" value={f} onChange={e=>setF(e.target.value)}><option value="">All stages</option>{d.stages.map((s:string)=><option key={s}>{s}</option>)}</select>
      <button className="btn2" onClick={()=>setShowArch(!showArch)}>{showArch?"Show active":"Show archive"}</button></div>
    {orders.map((o:any)=>{ const ok=o.proofs.some((p:any)=>p.status==="approved"); const i=d.stages.indexOf(o.status);
      return <div key={o.id} className="card space-y-2"><div className="flex flex-wrap justify-between"><b>{o.products.name} × {o.qty}</b><span className="text-xs font-bold">{o.status.toUpperCase()}</span></div>
        <p className="text-sm">{o.profiles?.email} · {o.config.w}×{o.config.h} mm · {o.config.material} · {inr(o.total)} · files {ok?"unlocked":"locked (awaiting approval)"}</p>
        <div className="flex flex-wrap gap-2 items-center">
          {i<d.stages.length-1&&<button className="btn2" onClick={()=>patch({order_id:o.id,status:d.stages[i+1]})}>Move to {d.stages[i+1]}</button>}
          <button className="btn2" disabled={!ok} onClick={()=>dl(`/api/printfile?order=${o.id}`)}>Print-ready PDF</button>
          <label className="btn2 cursor-pointer">CSV merge<input hidden type="file" accept=".csv" disabled={!ok} onChange={e=>e.target.files&&merge(o.id,e.target.files[0])}/></label>
          <button className="btn2" onClick={()=>patch({order_id:o.id,archived:!o.archived})}>{o.archived?"Unarchive":"Archive"}</button></div></div>;})}
    <h2 className="font-bold mt-6">Users ({d.users.length})</h2>{d.users.map((u:any)=><div key={u.id} className="text-sm">{u.email} · {u.role}</div>)}
  </div>;
}
