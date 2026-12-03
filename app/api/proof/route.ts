import { NextResponse } from "next/server";
import { svc, who } from "@/lib/server";
export async function POST(req:Request){
  const me = await who(req); if(!me) return NextResponse.json({error:"Sign in first"},{status:401});
  const { order_id, action, note, design } = await req.json();
  const s = svc(); const { data:o } = await s.from("orders").select("*").eq("id",order_id).single();
  if(!o||o.user_id!==me.user.id) return NextResponse.json({error:"Not found"},{status:404});
  const { data:ps } = await s.from("proofs").select("*").eq("order_id",order_id).order("version",{ascending:false});
  const last = ps![0];
  if(action==="approve"){
    await s.from("proofs").update({status:"approved",approved_by:me.user.id,approved_at:new Date().toISOString()}).eq("id",last.id);
    await s.from("orders").update({status:"production"}).eq("id",order_id);
  } else if(action==="change"){
    await s.from("proofs").update({status:"changes_requested",note}).eq("id",last.id);
    await s.from("orders").update({status:"artwork"}).eq("id",order_id);
  } else if(action==="revise"){
    await s.from("proofs").insert({order_id,version:last.version+1,design});
    await s.from("orders").update({status:"proof"}).eq("id",order_id);
  } else return NextResponse.json({error:"Bad action"},{status:400});
  return NextResponse.json({ok:true});
}
