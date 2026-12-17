// supabase/functions/send-contact-email/index.ts
//
// Called from the Contact page right after an Inquiry row is inserted.
// Sends the enquiry straight to hello@marginstudio.co.uk via Resend.

import { corsHeaders, handleOptions } from "../_shared/cors.ts";

import { createClient } from "npm:@supabase/supabase-js@2";
import { escapeHtml, reply, allowRequest } from "../_shared/security.ts";
const admin = createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") ?? "Margin Studio <hello@marginstudio.co.uk>";
const NOTIFY_EMAIL = Deno.env.get("NOTIFY_EMAIL") ?? "hello@marginstudio.co.uk";

Deno.serve(async (req) => {
  const preflight = handleOptions(req);
  if (preflight) return preflight;

  try {
    const { name, email, project_type, budget, message, server_save } = await req.json();

    if (typeof name !== "string" || !name.trim() || name.length>200 || typeof email !== "string" || email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof message !== "string" || !message.trim() || message.length>12000 || (budget != null && (typeof budget!=="string" || budget.length>500)) || !["branding","campaign","social_media","email_marketing","book_cover","website","package","other"].includes(project_type ?? "other")) {
      return new Response(JSON.stringify({ error: "name, email and message are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!await allowRequest(admin,"contact",email.trim().toLowerCase())) return reply(429,{error:"Too many enquiries. Try again later."});
    if (server_save === true) {
    const {error: saveError}=await admin.from("inquiries").insert({name:name.trim(),email:email.trim().toLowerCase(),project_type:project_type??"other",budget:budget??null,message,status:"new"});
    if(saveError) throw saveError;
    }
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: NOTIFY_EMAIL,
        reply_to: email,
        subject: `New enquiry: ${name} (${project_type ?? "other"})`,
        html: `
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Project type:</strong> ${escapeHtml(project_type ?? "—")}</p>
          <p><strong>Budget:</strong> ${escapeHtml(budget ?? "—")}</p>
          <p><strong>Message:</strong></p>
          <p>${escapeHtml(message).replace(/\n/g, "<br/>")}</p>
        `,
      }),
    });

    if (!resendResponse.ok) {
      const errText = await resendResponse.text();
      console.error("Resend error:", errText);
      return new Response(JSON.stringify({ ok: true, notification_sent: false }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error(err);
    return new Response(JSON.stringify({ error: err.message ?? "Unexpected error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
