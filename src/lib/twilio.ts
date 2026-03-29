const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || "";
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN || "";
const TWILIO_VERIFY_SERVICE_SID = process.env.TWILIO_VERIFY_SERVICE_SID || "";

export async function sendOTP(phone: string): Promise<{ success: boolean; message: string }> {
  const url = `https://verify.twilio.com/v2/Services/${TWILIO_VERIFY_SERVICE_SID}/Verifications`;

  const formData = new URLSearchParams();
  formData.append("To", phone);
  formData.append("Channel", "sms");

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
    });

    const data = await response.json();

    if (response.ok) {
      return { success: true, message: "OTP sent successfully" };
    } else {
      return { success: false, message: data.message || "Failed to send OTP" };
    }
  } catch (error) {
    return { success: false, message: "Network error sending OTP" };
  }
}

export async function verifyOTP(phone: string, code: string): Promise<{ success: boolean; message: string }> {
  const url = `https://verify.twilio.com/v2/Services/${TWILIO_VERIFY_SERVICE_SID}/VerificationCheck`;

  const formData = new URLSearchParams();
  formData.append("To", phone);
  formData.append("Code", code);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
    });

    const data = await response.json();

    if (response.ok && data.status === "approved") {
      return { success: true, message: "Phone verified successfully" };
    } else {
      return { success: false, message: data.message || "Invalid OTP code" };
    }
  } catch (error) {
    return { success: false, message: "Network error verifying OTP" };
  }
}
