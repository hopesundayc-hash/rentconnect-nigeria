import { NextRequest, NextResponse } from "next/server";
import { verifyOTP } from "@/lib/twilio";

export async function POST(request: NextRequest) {
  try {
    const { phone, code } = await request.json();

    if (!phone || !code) {
      return NextResponse.json(
        { success: false, message: "Phone and code are required" },
        { status: 400 }
      );
    }

    const result = await verifyOTP(phone, code);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
