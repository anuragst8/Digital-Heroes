import { createClient } from "@supabase/supabase-js";
export const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
export async function api(path:string, opts:any={}){
  const { data } = await sb.auth.getSession();
  return fetch(path,{...opts,headers:{...(typeof opts.body==="string"?{"Content-Type":"application/json"}:{}),Authorization:"Bearer "+(data.session?.access_token||"")}});
}
