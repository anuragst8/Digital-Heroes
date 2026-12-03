import { NextResponse } from "next/server";
import { svc, who } from "@/lib/server";
const STAGES=["quote","order","artwork","proof","production","completed"];
export async function GET(req:Request){
  const me = await who(req); if(!me||me.role!=="admin") return NextResponse.json({error:"Admin only"},{status:403});
  const s = svc();
  const { data:orders } = await s.from("orders").select("*, products(name,division), profiles(email), proofs(version,status)").order("created_at",{ascending:false});
  const { data:users } = await s.from("profiles").select("id,email,role");
  return NextResponse.json({orders,users,stages:STAGES});
}
export async function PATCH(req:Request){
  const me = await who(req); if(!me||me.role!=="admin") return NextResponse.json({error:"Admin only"},{status:403});
  const { order_id,status,archived } = await req.json(); const s=svc();
  if(status&&!STAGES.includes(status)) return NextResponse.json({error:"Bad status"},{status:400});
  await s.from("orders").update({...(status?{status}:{}),...(archived!==undefined?{archived}:{})}).eq("id",order_id);
  return NextResponse.json({ok:true});
}
