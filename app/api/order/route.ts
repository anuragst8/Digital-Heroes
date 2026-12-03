import { NextResponse } from "next/server";
import { svc, who } from "@/lib/server";
import { price } from "@/lib/pricing";
export async function POST(req:Request){
  const me = await who(req); if(!me) return NextResponse.json({error:"Sign in first"},{status:401});
  const { slug,w,h,material,qty,design } = await req.json();
  const s = svc(); const { data:p } = await s.from("products").select("*").eq("slug",slug).single();
  if(!p) return NextResponse.json({error:"Unknown product"},{status:400});
  if(!(w>=p.min_mm&&w<=p.max_mm&&h>=p.min_mm&&h<=p.max_mm)||!(qty>=1&&qty<=100000)||!(material in p.materials))
    return NextResponse.json({error:"Invalid configuration"},{status:400});
  const { total } = price(p,w,h,material,qty);
  const { data:o,error } = await s.from("orders").insert({user_id:me.user.id,product_id:p.id,config:{w,h,material},qty,total:+total.toFixed(2),status:"proof"}).select().single();
  if(error) return NextResponse.json({error:error.message},{status:500});
  await s.from("proofs").insert({order_id:o.id,version:1,design});
  return NextResponse.json({id:o.id});
}
