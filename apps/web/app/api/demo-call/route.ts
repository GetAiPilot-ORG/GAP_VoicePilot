import { NextResponse } from "next/server";
import { checkDemoEligibilityAction, triggerOneTimeDemoCallAction } from "@/app/actions/demoCall";

export async function GET() {
  try {
    const res = await checkDemoEligibilityAction();
    return NextResponse.json(res);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to check eligibility" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const phone_number = body.phone_number || body.phone || body.customerNumber;

    if (!phone_number) {
      return NextResponse.json({ error: "Missing required field: phone_number" }, { status: 400 });
    }

    const res = await triggerOneTimeDemoCallAction({
      phone_number,
      customer_name: body.customer_name || body.customerName || body.name,
      business_name: body.business_name || body.businessName,
      niche: body.niche || body.industry || body.useCase,
      custom_niche: body.custom_niche || body.customNiche,
      services: body.services,
      goal: body.goal,
      language: body.language,
    });

    if (!res.success) {
      const status =
        res.needAuth ? 401 :
        (res as any).busy ? 429 :
        (res as any).dbFailed ? 503 :
        400;
      return NextResponse.json(res, { status });
    }

    return NextResponse.json(res);
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to trigger demo call" }, { status: 500 });
  }
}
