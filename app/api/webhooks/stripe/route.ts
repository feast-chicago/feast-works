import { getBusiness } from "@/actions/business";
import { stripe } from "@/lib/stripe";
import { supabase } from "@/lib/supabase";
import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

export async function POST(request: NextRequest) {
  const { userId } = await auth();

  if (!userId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.text(); // Raw body, or the signature check fails
  const { id }: { id: string } = await request.json();

  const business = await getBusiness(id);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      request.headers.get("stripe-signature")!,
      process.env.STRIPE_CONNECT_WEBHOOK_SECRET!,
    );
  } catch {
    return new NextResponse("Bad signature", { status: 400 });
  }

  const seen = await supabase().from("stripe_events").insert({ id: event.id });
  if (seen.error?.code === "23505")
    return NextResponse.json({ duplicate: true });

  try {
    switch (event.type) {
      case "account.updated": {
        const account = event.data.object as Stripe.Account;
        await supabase()
          .from("businesses")
          .update({
            ...business,
            settings: {
              is_payment_charges_enabled: account.charges_enabled,
              is_payment_details_submitted: account.details_submitted,
            },
          })
          .eq("id", id);
        break;
      }
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const transcationId = session.metadata?.order_id;
        if (!transcationId || session.payment_status !== "paid") break; // Ignore "unpaid", "no_payment_required", or other statuses

        const { data: transcation } = await supabase()
          .from("transcations")
          .update({
            status: "paid",
            stripe_payment_intent_id: session.payment_intent as string,
          })
          .eq("id", transcationId)
          .eq("status", "pending") // If already paid, this matches nothing
          .select()
          .maybeSingle(); // not .single(), which errors on zero rows

        if (!transcation) break; // duplicate delivery, nothing to do

        await supabase()
          .from("transactions")
          .update({
            status: "paid",
            stripe_payment_intent_id: session.payment_intent as string,
          })
          .eq("id", transcationId)
          .select()
          .single();
        // TODO: if (order?.promotion_id) call redeem_promotion(...), then notify the restaurant
        break;
      }
      case "checkout.session.expired": {
        const session = event.data.object as Stripe.Checkout.Session;
        await supabase()
          .from("transactions")
          .update({ status: "expired" })
          .eq("payment_session_id", session.id);
        break;
      }
    }
  } catch (err) {
    await supabase().from("stripe_events").delete().eq("id", event.id); // let Stripe retry
    return new NextResponse("Handler failed", { status: 500 });
  }
  return NextResponse.json({ received: true });
}
