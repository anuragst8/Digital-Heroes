"use client"; import { Suspense,useEffect,useRef,useState } from "react"; import { useRouter,useSearchParams } from "next/navigation";
import { sb,api } from "@/lib/supabase"; import { price,inr } from "@/lib/pricing";
type Obj={text:string;x:number;y:number;size:number;color:string};
function Designer(){
  const sp=useSearchParams(), r=useRouter(); const orderId=sp.get("order");
  const [cfg,setCfg]=useState<any>(null); const [p,setP]=useState<any>(null);
  const [objs,setObjs]=useState<Obj[]>([{text:"Your text",x:5,y:5,size:20,color:"#15191e"}]);
  const [err,setErr]=useState(""); const [busy,setBusy]=useState(false); const drag=useRef<any>(null);
  useEffect(()=>{(async()=>{
    if(orderId){
      const {data:o}=await sb.from("orders").select("*, products(*), proofs(*)").eq("id",orderId).single();
      if(!o) return; setP(o.products); setCfg({...o.config,qty:o.qty});
      const last=[...o.proofs].sort((a:any,b:any)=>b.version-a.version)[0]; setObjs(last.design.objects);
    } else {
      const slug=sp.get("product"); const {data}=await sb.from("products").select("*").eq("slug",slug).single();
      setP(data); setCfg({w:+sp.get("w")!,h:+sp.get("h")!,material:sp.get("material"),qty:+sp.get("qty")!});
    }})();},[]);
  if(!p||!cfg) return <p>Loading…</p>;
  const S=Math.min(520/cfg.w,360/cfg.h);
  const clamp=(o:Obj):Obj=>({...o,x:Math.max(0,Math.min(cfg.w-5,o.x)),y:Math.max(0,Math.min(cfg.h-3,o.y)),size:Math.max(6,Math.min(200,o.size))});
  const set=(i:number,patch:Partial<Obj>)=>setObjs(a=>a.map((o,j)=>j===i?clamp({...o,...patch}):o));
  function move(e:React.PointerEvent){ const d=drag.current; if(!d)return; set(d.i,{x:d.ox+(e.clientX-d.sx)/S,y:d.oy+(e.clientY-d.sy)/S}); }
  async function submit(){ setBusy(true); setErr("");
    const design={objects:objs};
    const res = orderId? await api("/api/proof",{method:"POST",body:JSON.stringify({order_id:orderId,action:"revise",design})})
      : await api("/api/order",{method:"POST",body:JSON.stringify({slug:p.slug,...cfg,design})});
    const j=await res.json(); setBusy(false);
    if(!res.ok) return setErr(j.error==="Sign in first"?"Sign in to place your order.":j.error); r.push("/dashboard"); }
  const t = price(p,cfg.w,cfg.h,cfg.material,cfg.qty);
  return <div className="grid md:grid-cols-[auto,1fr] gap-4">
    <div>
      <div className="relative bg-white border-2 border-dashed border-accent overflow-hidden touch-none select-none" style={{width:cfg.w*S,height:cfg.h*S}}
        onPointerMove={move} onPointerUp={()=>drag.current=null} onPointerLeave={()=>drag.current=null}>
        {objs.map((o,i)=><div key={i} className="absolute cursor-move whitespace-nowrap overflow-hidden font-bold"
          style={{left:o.x*S,top:o.y*S,maxWidth:(cfg.w-o.x)*S,fontSize:o.size*0.3528*S,color:o.color,lineHeight:1}}
          onPointerDown={e=>{drag.current={i,sx:e.clientX,sy:e.clientY,ox:o.x,oy:o.y};}}>{o.text}</div>)}
      </div>
      <p className="text-sm mt-2">{p.name}: {cfg.w}×{cfg.h} mm, {cfg.material}. Content stays inside the dashed print area.</p>
    </div>
    <div className="space-y-3">
      {objs.map((o,i)=><div key={i} className="card grid grid-cols-2 gap-2">
        <input className="inp col-span-2" value={o.text} onChange={e=>set(i,{text:e.target.value})}/>
        <label className="text-xs">Size (pt)<input className="inp" type="number" value={o.size} onChange={e=>set(i,{size:+e.target.value})}/></label>
        <label className="text-xs">Colour<input className="inp h-10 p-1" type="color" value={o.color} onChange={e=>set(i,{color:e.target.value})}/></label>
        <label className="text-xs">X (mm)<input className="inp" type="number" value={Math.round(o.x)} onChange={e=>set(i,{x:+e.target.value})}/></label>
        <label className="text-xs">Y (mm)<input className="inp" type="number" value={Math.round(o.y)} onChange={e=>set(i,{y:+e.target.value})}/></label>
        <button className="btn2 col-span-2" onClick={()=>setObjs(a=>a.filter((_,j)=>j!==i))}>Remove text</button></div>)}
      <button className="btn2" onClick={()=>setObjs(a=>[...a,{text:"New text",x:5,y:5+a.length*8,size:16,color:"#15191e"}])}>Add text</button>
      <p className="text-xs">Race numbers: use {"{{name}}"} or {"{{number}}"} as placeholders, then merge a CSV from the admin panel.</p>
      {err&&<p className="text-red-700 text-sm">{err}</p>}
      <button className="btn w-full" disabled={busy||!objs.length} onClick={submit}>{orderId?"Save as new proof version":`Pay ${inr(t.total)} and send for proof`}</button>
      {!orderId&&<p className="text-xs">Checkout is a test-mode stand-in: no real payment is taken.</p>}
    </div></div>;
}
export default function Page(){ return <Suspense fallback={<p>Loading…</p>}><Designer/></Suspense>; }
