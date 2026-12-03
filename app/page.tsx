"use client"; import { useEffect,useState } from "react"; import Link from "next/link";
import { sb } from "@/lib/supabase"; import { price,inr } from "@/lib/pricing";
export default function Home(){
  const [ps,setPs]=useState<any[]>([]); const [p,setP]=useState<any>(null);
  const [w,setW]=useState(100),[h,setH]=useState(60),[m,setM]=useState(""),[q,setQ]=useState(100);
  useEffect(()=>{sb.from("products").select("*").order("id").then(({data})=>{setPs(data||[]);pick(data?.[0]);});},[]);
  function pick(x:any){ if(!x)return; setP(x); setM(Object.keys(x.materials)[0]); setW(Math.max(x.min_mm,Math.min(100,x.max_mm))); setH(Math.max(x.min_mm,Math.min(60,x.max_mm))); }
  const ok = p && w>=p.min_mm&&w<=p.max_mm&&h>=p.min_mm&&h<=p.max_mm&&q>=1;
  const r = ok&&m? price(p,w,h,m,q):null;
  return <div className="space-y-6">
    <h1 className="text-4xl font-black tracking-tight max-w-xl">Print that is configured, designed and proofed before it hits the press.</h1>
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">{ps.map(x=>
      <button key={x.id} onClick={()=>pick(x)} className={"card text-left font-bold transition "+(p?.id===x.id?"border-accent ring-2 ring-accent":"hover:border-ink")}>{x.name}</button>)}</div>
    {p&&<div className="card grid md:grid-cols-2 gap-4">
      <div className="space-y-3">
        <label className="block text-sm">Width (mm, {p.min_mm}-{p.max_mm})<input className="inp" type="number" value={w} onChange={e=>setW(+e.target.value)}/></label>
        <label className="block text-sm">Height (mm)<input className="inp" type="number" value={h} onChange={e=>setH(+e.target.value)}/></label>
        <label className="block text-sm">Material<select className="inp" value={m} onChange={e=>setM(e.target.value)}>{Object.keys(p.materials).map(k=><option key={k}>{k}</option>)}</select></label>
        <label className="block text-sm">Quantity<input className="inp" type="number" min={1} value={q} onChange={e=>setQ(+e.target.value)}/></label>
      </div>
      <div className="flex flex-col justify-between">
        {r?<div><div className="text-5xl font-black">{inr(r.total)}</div>
          <p className="text-sm mt-2">{inr(r.unit)} per unit · incl. tax {inr(r.tax)}</p>
          <p className="text-sm">{r.pct?`${r.pct}% volume discount applied`:`Order ${[...p.tiers].sort((a:any,b:any)=>a.min-b.min)[0].min}+ for a volume discount`}</p></div>
          :<p className="text-red-700">Size must be between {p.min_mm} and {p.max_mm} mm.</p>}
        {r&&<Link className="btn text-center mt-4" href={`/designer?product=${p.slug}&w=${w}&h=${h}&material=${encodeURIComponent(m)}&qty=${q}`}>Design and order</Link>}
      </div></div>}
  </div>;
}
