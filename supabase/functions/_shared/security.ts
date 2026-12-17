import { corsHeaders } from "./cors.ts";
export const escapeHtml = (value: unknown) => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
export function reply(status: number, body: object) {
  return new Response(JSON.stringify(body), {status, headers: {...corsHeaders,"Content-Type":"application/json"}});
}
export async function allowRequest(client: any, scope: string, email: string) {
  const {data,error}=await client.rpc("margin_take_request", {p_scope:scope,p_email:email});
  if(error) throw error;
  return data === true;
}
