// ================================================================
// Send Verification Credentials — Supabase Edge Function
//
// Called when a verification submission is approved.
// Sends the auto-generated login credentials to the applicant.
//
// Environment variables (set in Supabase dashboard):
//   SMTP_HOST      - SMTP server hostname
//   SMTP_PORT      - SMTP server port (default: 587)
//   SMTP_USER      - SMTP username
//   SMTP_PASS      - SMTP password
//   SMTP_FROM      - From email address
//   SMTP_FROM_NAME - From name (default: "DonationVerify")
//   APP_URL        - App login URL (default: "https://donation.app/login")
//
// If SMTP is not configured, credentials are returned in the response
// for the client to handle (admin dashboard fallback).
// ================================================================

import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

interface EmailRequest {
  submission_id: string;
  applicant_name: string;
  applicant_email: string;
  applicant_phone?: string | null;
  company_name: string;
  org_type: string;
  username: string;
  password: string;
  score: number;
  priority_level: string;
}

interface EmailResponse {
  success: boolean;
  message: string;
  credentials?: {
    email: string;
    password: string;
  };
}

const SMTP_HOST = Deno.env.get("SMTP_HOST");
const SMTP_PORT = parseInt(Deno.env.get("SMTP_PORT") || "587", 10);
const SMTP_USER = Deno.env.get("SMTP_USER");
const SMTP_PASS = Deno.env.get("SMTP_PASS");
const SMTP_FROM = Deno.env.get("SMTP_FROM") || "noreply@donationverify.app";
const SMTP_FROM_NAME = Deno.env.get("SMTP_FROM_NAME") || "DonationVerify";
const APP_URL = Deno.env.get("APP_URL") || "https://donation.app/login";

const ORG_TYPE_LABELS: Record<string, string> = {
  government: "Government Citizen Support",
  university: "University Needy Student",
  hospital: "Hospital Medical Support",
  school: "School Scholarship",
  ngo: "NGO Community Support",
  company: "Company Employee Assistance",
};

async function sendEmailViaSMTP(
  to: string,
  name: string,
  username: string,
  password: string,
  orgLabel: string,
  companyName: string,
): Promise<void> {
  const { SmtpClient } = await import("https://deno.land/x/smtp@v0.7.0/mod.ts");

  const subject = `Your DonationVerify Account Has Been Created – ${orgLabel} Verification`;
  const body = generateEmailHtml(name, username, password, orgLabel, companyName);

  const client = new SmtpClient();
  await client.connectTLS({
    hostname: SMTP_HOST!,
    port: SMTP_PORT,
    username: SMTP_USER!,
    password: SMTP_PASS!,
  });

  await client.send({
    from: `${SMTP_FROM_NAME} <${SMTP_FROM}>`,
    to,
    subject,
    content: body,
    html: body,
  });

  await client.close();
}

function generateEmailHtml(
  name: string,
  username: string,
  password: string,
  orgLabel: string,
  companyName: string,
): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background: #f1f5f9; }
    .container { max-width: 560px; margin: 40px auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #2563eb, #1d4ed8); padding: 32px; text-align: center; }
    .header h1 { color: #ffffff; font-size: 24px; margin: 0; }
    .header p { color: #bfdbfe; font-size: 14px; margin: 8px 0 0; }
    .body { padding: 32px; }
    .greeting { font-size: 16px; color: #1e293b; margin-bottom: 20px; }
    .badge { display: inline-block; background: #dbeafe; color: #1d4ed8; font-size: 12px; font-weight: 600; padding: 4px 12px; border-radius: 20px; margin-bottom: 16px; }
    .credentials { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 20px 0; }
    .credentials .row { display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px solid #e2e8f0; }
    .credentials .row:last-child { border-bottom: none; }
    .credentials .label { font-size: 12px; color: #64748b; }
    .credentials .value { font-size: 14px; font-family: 'SF Mono', 'Fira Code', monospace; font-weight: 600; color: #1e293b; }
    .btn { display: inline-block; background: #2563eb; color: #ffffff; text-decoration: none; padding: 12px 32px; border-radius: 10px; font-weight: 600; font-size: 14px; margin-top: 20px; }
    .footer { padding: 24px 32px; text-align: center; border-top: 1px solid #e2e8f0; }
    .footer p { font-size: 12px; color: #94a3b8; margin: 4px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✅ Verification Approved</h1>
      <p>Your ${orgLabel} verification has been approved</p>
    </div>
    <div class="body">
      <div class="greeting">
        Dear <strong>${name}</strong>,<br><br>
        Your verification submitted by <strong>${companyName}</strong> has been reviewed and approved.
        An account has been created for you on the donation platform.
      </div>
      <div class="badge">${orgLabel}</div>
      <div class="credentials">
        <div class="row">
          <span class="label">Username (Email)</span>
          <span class="value">${username}</span>
        </div>
        <div class="row">
          <span class="label">Temporary Password</span>
          <span class="value">${password}</span>
        </div>
      </div>
      <p style="font-size: 14px; color: #64748b;">
        Use these credentials to log in to the donation app. You can change your password after logging in.
      </p>
    </div>
    <div class="footer">
      <p>DonationVerify — Secure Donation Platform</p>
      <p>If you did not request this verification, please ignore this email.</p>
    </div>
  </div>
</body>
</html>`;
}

async function sendFallbackResponse(req: EmailRequest): Promise<EmailResponse> {
  console.log(
    `[FALLBACK] SMTP not configured. Returning credentials for ${req.applicant_email}`,
  );
  return {
    success: true,
    message: "SMTP not configured. Credentials returned in response.",
    credentials: {
      email: req.applicant_email,
      password: req.password,
    },
  };
}

serve(async (req) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const body: EmailRequest = await req.json();

    if (!body.applicant_email || !body.password || !body.applicant_name) {
      return new Response(
        JSON.stringify({ success: false, message: "Missing required fields: applicant_email, password, applicant_name" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const orgLabel = ORG_TYPE_LABELS[body.org_type] || body.org_type;

    if (SMTP_HOST && SMTP_USER && SMTP_PASS) {
      await sendEmailViaSMTP(
        body.applicant_email,
        body.applicant_name,
        body.username || body.applicant_email,
        body.password,
        orgLabel,
        body.company_name,
      );

      console.log(`[SENT] Email to ${body.applicant_email} for submission ${body.submission_id}`);

      return new Response(
        JSON.stringify({ success: true, message: "Email sent successfully" }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // SMTP not configured — return credentials for client-side handling
    const fallback = await sendFallbackResponse(body);
    return new Response(
      JSON.stringify(fallback),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );

  } catch (error) {
    console.error("[ERROR]", error);
    return new Response(
      JSON.stringify({ success: false, message: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
