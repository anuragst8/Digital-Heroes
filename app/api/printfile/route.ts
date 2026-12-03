import { NextResponse } from "next/server";
import { svc, who } from "@/lib/server";
import { buildPdf } from "@/lib/pdf";
export async function GET(req:Request){
  const me = await who(req); if(!me||me.role!=="admin") return NextResponse.json({error:"Admin only"},{status:403});
  const id = new URL(req.url).searchParams.get("order")!;
  const s = svc(); const { data:o } = await s.from("orders").select("*, products(slug,bleed_mm)").eq("id",id).single();
  const { data:pr } = await s.from("proofs").select("*").eq("order_id",id).eq("status","approved").order("version",{ascending:false}).limit(1);
  if(!o||!pr?.length) return NextResponse.json({error:"Locked: no approved proof"},{status:409});
  const pdf = await buildPdf(pr[0].design,o.config.w,o.config.h,Number(o.products.bleed_mm));
  const name = `${id}_${o.products.slug}_${new Date().toISOString().slice(0,10)}_Output.pdf`;
  return new NextResponse(Buffer.from(pdf),{headers:{"Content-Type":"application/pdf","Content-Disposition":`attachment; filename="${name}"`}});
}
