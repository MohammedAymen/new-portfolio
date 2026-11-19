import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const name = (body.name ?? "").toString().trim().slice(0, 120);
  const email = (body.email ?? "").toString().trim().slice(0, 160);
  const message = (body.message ?? "").toString().trim().slice(0, 4000);

  if (!name || !email || !message) {
    return NextResponse.json({ error: "All fields are required." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Please provide a valid email." }, { status: 400 });
  }

  // Forward the message to Mohamed's inbox by returning a mailto: link.
  // A server email integration can be added later (e.g., Resend) by setting
  // CONTACT_FORWARD_TO and a mail provider — see README.
  const forwardTo = process.env.CONTACT_FORWARD_TO || "mohamed10ayman24@gmail.com";
  const subject = `Portfolio contact · ${name}`;
  const bodyText = `Name: ${name}\nEmail: ${email}\n\n${message}`;
  const mailto = `mailto:${forwardTo}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

  return NextResponse.json({ ok: true, mailto });
}
