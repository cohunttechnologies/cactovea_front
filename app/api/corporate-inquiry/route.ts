import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import { prisma } from "@/lib/db";

const RECAPTCHA_SECRET_KEY = process.env.RECAPTCHA_SECRET_KEY!;

function escapeHtml(str: string): string {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function createMimeMessage(from: string, to: string, subject: string, html: string, replyTo?: string): string {
    const headers = [
        `From: ${from}`,
        `To: ${to}`,
        `Subject: ${subject}`,
        `MIME-Version: 1.0`,
        `Content-Type: text/html; charset="UTF-8"`,
    ];
    if (replyTo) headers.push(`Reply-To: ${replyTo}`);

    const message = headers.join("\r\n") + "\r\n\r\n" + html;
    return Buffer.from(message).toString("base64url");
}

async function getGmailClient() {
    const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        "https://developers.google.com/oauthplayground"
    );
    oauth2Client.setCredentials({
        refresh_token: process.env.GMAIL_REFRESH_TOKEN,
    });
    return google.gmail({ version: "v1", auth: oauth2Client });
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { name, email, company, phone, quantity, message, recaptchaToken } = body;

        // Verify reCAPTCHA
        const recaptchaRes = await fetch("https://www.google.com/recaptcha/api/siteverify", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: `secret=${RECAPTCHA_SECRET_KEY}&response=${recaptchaToken}`,
        });
        const recaptchaData = await recaptchaRes.json();

        if (!recaptchaData.success || recaptchaData.score < 0.5) {
            return NextResponse.json(
                { error: "reCAPTCHA verification failed. Please try again." },
                { status: 400 }
            );
        }

        // Validate required fields
        if (!name?.trim() || !email?.trim() || !company?.trim() || !message?.trim()) {
            return NextResponse.json(
                { error: "Please fill all required fields." },
                { status: 400 }
            );
        }

        // Server-side validation
        if (name.trim().length < 2 || !/^[a-zA-Z\s.''-]+$/.test(name.trim())) {
            return NextResponse.json({ error: "Invalid name." }, { status: 400 });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            return NextResponse.json({ error: "Invalid email address." }, { status: 400 });
        }

        if (message.trim().length < 20) {
            return NextResponse.json({ error: "Message too short." }, { status: 400 });
        }

        if (/(http|www\.|\.com\/|\.net\/|bit\.ly)/i.test(message)) {
            return NextResponse.json({ error: "Links are not allowed." }, { status: 400 });
        }

        // Sanitize inputs for email HTML
        const safeName = escapeHtml(name.trim());
        const safeEmail = escapeHtml(email.trim());
        const safeCompany = escapeHtml(company.trim());
        const safePhone = escapeHtml(phone?.trim() || "");
        const safeQuantity = escapeHtml(quantity || "");
        const safeMessage = escapeHtml(message.trim());

        const gmail = await getGmailClient();
        const gmailUser = process.env.GMAIL_USER!;

        // Admin notification email
        const adminHtml = `
            <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
                <div style="border-bottom: 2px solid #5C7A65; padding-bottom: 20px; margin-bottom: 30px;">
                    <h1 style="color: #1A1A1A; font-size: 24px; margin: 0;">New Corporate Inquiry</h1>
                </div>
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 12px 0; color: #888; font-size: 14px; width: 140px;">Name</td>
                        <td style="padding: 12px 0; color: #1A1A1A; font-size: 16px;">${safeName}</td>
                    </tr>
                    <tr>
                        <td style="padding: 12px 0; color: #888; font-size: 14px;">Email</td>
                        <td style="padding: 12px 0; color: #1A1A1A; font-size: 16px;">${safeEmail}</td>
                    </tr>
                    <tr>
                        <td style="padding: 12px 0; color: #888; font-size: 14px;">Phone</td>
                        <td style="padding: 12px 0; color: #1A1A1A; font-size: 16px;">${safePhone || "Not provided"}</td>
                    </tr>
                    <tr>
                        <td style="padding: 12px 0; color: #888; font-size: 14px;">Company</td>
                        <td style="padding: 12px 0; color: #1A1A1A; font-size: 16px;">${safeCompany}</td>
                    </tr>
                    <tr>
                        <td style="padding: 12px 0; color: #888; font-size: 14px;">Est. Quantity</td>
                        <td style="padding: 12px 0; color: #1A1A1A; font-size: 16px;">${safeQuantity || "Not specified"}</td>
                    </tr>
                    <tr>
                        <td style="padding: 12px 0; color: #888; font-size: 14px; vertical-align: top;">Message</td>
                        <td style="padding: 12px 0; color: #1A1A1A; font-size: 16px;">${safeMessage}</td>
                    </tr>
                </table>
                <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; color: #aaa; font-size: 12px;">
                    reCAPTCHA Score: ${recaptchaData.score}
                </div>
            </div>
        `;

        // User confirmation email
        const userHtml = `
            <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 40px 20px;">
                <div style="text-align: center; margin-bottom: 40px;">
                    <h1 style="color: #1A1A1A; font-size: 28px; font-weight: normal; margin: 0;">CACTOVEA</h1>
                </div>
                <p style="color: #1A1A1A; font-size: 18px; line-height: 1.6;">Dear ${safeName},</p>
                <p style="color: #555; font-size: 16px; line-height: 1.8;">
                    Thank you for reaching out to us. We've received your corporate inquiry and our team will review your requirements shortly.
                </p>
                <p style="color: #555; font-size: 16px; line-height: 1.8;">
                    We typically respond within 24-48 business hours with a customized proposal tailored to your needs.
                </p>
                <div style="margin: 40px 0; padding: 20px; background: #F4F1EA; text-align: center;">
                    <p style="color: #5C7A65; font-size: 14px; font-weight: bold; letter-spacing: 2px; margin: 0;">SUSTAINABLE. ETHICAL. EXCEPTIONAL.</p>
                </div>
                <p style="color: #888; font-size: 14px;">Warm regards,<br/>The Cactovea Team</p>
            </div>
        `;

        // Send admin email
        await gmail.users.messages.send({
            userId: "me",
            requestBody: {
                raw: createMimeMessage(
                    `"Cactovea Corporate" <${gmailUser}>`,
                    gmailUser,
                    `New Corporate Inquiry from ${safeCompany}`,
                    adminHtml,
                    email.trim()
                ),
            },
        });

        // Send confirmation email to user
        await gmail.users.messages.send({
            userId: "me",
            requestBody: {
                raw: createMimeMessage(
                    `"Cactovea" <${gmailUser}>`,
                    email.trim(),
                    "We've received your corporate inquiry - Cactovea",
                    userHtml
                ),
            },
        });

        // Persist to DB and create admin notification (non-blocking)
        try {
            await prisma.corporateInquiry.create({
                data: {
                    name: name.trim(),
                    email: email.trim(),
                    company: company.trim(),
                    phone: phone?.trim() || null,
                    quantity: quantity || null,
                    message: message.trim(),
                    recaptchaScore: recaptchaData.score,
                },
            });
            await prisma.notification.create({
                data: {
                    type: 'CORPORATE_INQUIRY',
                    title: 'New Corporate Inquiry',
                    body: `${company.trim()} — ${name.trim()}`,
                    link: '/dashboard/corporate',
                },
            });
        } catch {
            // DB write failed — emails already sent, don't fail the request
        }

        return NextResponse.json({ success: true, message: "Inquiry submitted successfully!" });
    } catch (error) {
        console.error("Corporate inquiry error:", error);
        return NextResponse.json(
            { error: "Something went wrong. Please try again later." },
            { status: 500 }
        );
    }
}
