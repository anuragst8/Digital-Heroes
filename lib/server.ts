import { createClient } from "@supabase/supabase-js";
export const svc = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
export async function who(req:Request){
  const t = (req.headers.get("authorization")||"").replace("Bearer ","");
  if(!t) return null;
  const s = svc(); const { data } = await s.auth.getUser(t);
  if(!data.user) return null;
  const { data: p } = await s.from("profiles").select("role").eq("id",data.user.id).single();
  return { user:data.user, role:p?.role||"customer" };
}
