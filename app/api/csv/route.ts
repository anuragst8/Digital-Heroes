import { NextResponse } from "next/server";
import Papa from "papaparse";
import { svc, who } from "@/lib/server";
import { buildPdf } from "@/lib/pdf";
export async function POST(req:Request){
  const me = await who(req); if(!me||me.role!=="admin") return NextResponse.json({error:"Admin only"},{status:403});
  const { order_id, csv } = await req.json();
  const s = svc(); const { data:o } = await s.from("orders").select("*, products(slug,bleed_mm)").eq("id",order_id).single();
  const { data:pr } = await s.from("proofs").select("*").eq("order_id",order_id).eq("status","approved").order("version",{ascending:false}).limit(1);
  if(!o||!pr?.length) return NextResponse.json({error:"Locked: no approved proof"},{status:409});
  const rows = Papa.parse(csv,{header:true,skipEmptyLines:true}).data as any[];
  if(!rows.length||rows.length>2000) return NextResponse.json({error:"CSV needs 1-2000 rows"},{status:400});
  const pdf = await buildPdf(pr[0].design,o.config.w,o.config.h,Number(o.products.bleed_mm),rows);
  const name = `${order_id}_${o.products.slug}_${new Date().toISOString().slice(0,10)}_Merge.pdf`;
  return new NextResponse(Buffer.from(pdf),{headers:{"Content-Type":"application/pdf","Content-Disposition":`attachment; filename="${name}"`}});
}
