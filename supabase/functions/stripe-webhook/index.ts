// supabase/functions/stripe-webhook/index.ts
//
// Stripe calls this URL directly (not the browser) whenever a payment event
// happens. This is the ONLY place a `purchases` row is ever created — that's
// what makes "did this person actually pay" trustworthy. Configure this as
// an endpoint in the Stripe Dashboard listening for `checkout.session.completed`.
//
// A checkout session can now contain several cart line items. Each line
// item's ad-hoc Stripe product carries our product_id / variant_id /
// variant_label in its metadata (set in create-checkout-session), so we
// fetch the session's line items and write one `purchases` row per item.
//
// Deploy with --no-verify-jwt since Stripe can't send a Supabase auth header:
//   supabase functions deploy stripe-webhook --no-verify-jwt

import { createClient } from "npm:@supabase/supabase-js@2";
import Stripe from "npm:stripe@16";
import { escapeHtml } from "../_shared/security.ts";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
  apiVersion: "2024-06-20",
});

const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET")!;

const supabaseAdmin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") ?? "Margin Studio <hello@marginstudio.co.uk>";
const NOTIFY_EMAIL = Deno.env.get("NOTIFY_EMAIL") ?? "hello@marginstudio.co.uk";

async function sendEmail(to: string, subject: string, html: string) {
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: FROM_EMAIL, to, subject, html }),
  });
}

Deno.serve(async (req) => {
  const signature = req.headers.get("stripe-signature");
  const body = await req.text();

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, signature!, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message);
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.payment_status !== "paid" && session.payment_status !== "no_payment_required") return new Response("Payment pending", {status:200});
    const { user_id } = session.metadata ?? {};

    if (!user_id) {
      console.error("Missing user_id metadata on checkout session", session.id);
      return new Response("Missing metadata", { status: 400 });
    }

    const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
      expand: ["data.price.product"],
      limit: 100,
    });

    const purchasedForEmail: { name: string; amount: number }[] = [];

    for (const line of lineItems.data) {
      const price = line.price;
      const stripeProduct = price?.product as Stripe.Product | undefined;
      const metadata = stripeProduct?.metadata ?? {};
      const productId = metadata.product_id;
      const variantId = metadata.variant_id || null;
      const variantLabel = metadata.variant_label || null;
      const lineName = stripeProduct?.name ?? line.description ?? "Product";
      const lineAmount = (line.amount_total ?? 0) / 100;

      if (!productId) {
        console.error("Line item missing product_id metadata", session.id, line.id);
        continue;
      }

      // Idempotency: a webhook retry must not insert the same line twice.
      let existingQuery = supabaseAdmin
        .from("purchases")
        .select("id")
        .eq("stripe_checkout_session_id", session.id)
        .eq("product_id", productId);
      existingQuery = variantId
        ? existingQuery.eq("variant_id", variantId)
        : existingQuery.is("variant_id", null);
      const { data: existing, error: existingError } = await existingQuery.maybeSingle();
      if (existingError) return new Response("Purchase lookup failed", {status:500});

      if (existing) continue;

      const { error: insertError } = await supabaseAdmin.from("purchases").insert({
        user_id,
        product_id: productId,
        product_name: lineName,
        variant_id: variantId,
        variant_label: variantLabel,
        amount_paid: lineAmount,
        currency: session.currency ?? "gbp",
        stripe_checkout_session_id: session.id,
        stripe_payment_intent_id: session.payment_intent as string,
        status: "completed",
      });

      if (insertError) {
        if (insertError.code === "23505") continue;
        console.error("Failed to insert purchase:", insertError);
        return new Response("Purchase insert failed", {status:500});
      }

      purchasedForEmail.push({ name: lineName, amount: lineAmount });

      const { data: productRow } = await supabaseAdmin
        .from("products")
        .select("category")
        .eq("id", productId)
        .single();

      if (productRow?.category === "premade_covers") {
        await supabaseAdmin
          .from("products")
          .update({ sold_out: true })
          .eq("id", productId);
      }
    }

    if (purchasedForEmail.length > 0) {
      const customerEmail = session.customer_email ?? session.customer_details?.email;
      const itemsListHtml = purchasedForEmail
        .map((p) => `<li>${escapeHtml(p.name)} — £${p.amount.toFixed(2)}</li>`)
        .join("");
      const total = ((session.amount_total ?? 0) / 100).toFixed(2);

      if (customerEmail) {
        await sendEmail(
          customerEmail,
          "Your Margin Studio purchase",
          `<p>Thanks for your purchase — everything below is ready in your library.</p>
           <ul>${itemsListHtml}</ul>
           <p><a href="${Deno.env.get("SITE_URL") ?? "https://marginstudio.co.uk"}/library">Go to your library</a> to download it (up to 5 downloads per item).</p>`
        );
      }

      await sendEmail(
        NOTIFY_EMAIL,
        `New sale: ${purchasedForEmail.length > 1 ? `${purchasedForEmail.length} items` : purchasedForEmail[0].name}`,
        `<p>${escapeHtml(customerEmail ?? "A customer")} just bought:</p>
         <ul>${itemsListHtml}</ul>
         <p>Total: £${total}</p>
         <p>Payment intent: ${session.payment_intent}</p>`
      );
    }
  }

  return new Response(JSON.stringify({ received: true }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});