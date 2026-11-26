import nodemailer from "nodemailer";
function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function getMailConfig() {
  const resendApiKey = (process.env.RESEND_API_KEY || "").trim();
  const smtpHost = (process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const smtpPort = Number(process.env.SMTP_PORT || 587);
  const smtpSecure = process.env.SMTP_SECURE === "true" || smtpPort === 465;
  const smtpUser = (process.env.SMTP_USER || "").trim();
  const smtpPass = (process.env.SMTP_PASS || "").trim();
  const smtpFrom = (process.env.SMTP_FROM || "").trim();
  const resendFrom = (process.env.RESEND_FROM || "").trim();
  return {
    resendApiKey,
    smtpHost,
    smtpPort,
    smtpSecure,
    smtpUser,
    smtpPass,
    smtpFrom,
    resendFrom
  };
}
export function isEmailGatewayConfigured() {
  const cfg = getMailConfig();
  return Boolean(cfg.resendApiKey || cfg.smtpUser && cfg.smtpPass);
}
export async function sendVerificationOtpEmail(toEmail, otpCode, purpose = "register") {
  const cfg = getMailConfig();
  if (!isEmailGatewayConfigured()) {
    return {
      sent: false,
      provider: "none",
      errorCode: "EMAIL_NOT_CONFIGURED",
      error: "Email delivery is not configured yet. Please add SMTP_USER & SMTP_PASS (e.g., Gmail + 16-digit App Password) or RESEND_API_KEY in Settings \u2192 Secrets."
    };
  }
  const cleanTo = toEmail.trim().toLowerCase();
  const safeOtp = escapeHtml(otpCode);
  const isPasswordReset = purpose === "forgot_password";
  const subject = isPasswordReset ? "Maheshram Dewangan & Bros. \u2014 Password Reset Verification OTP" : "Maheshram Dewangan & Bros. \u2014 Email Verification OTP";
  const heading = isPasswordReset ? "Reset Your Account Password" : "Verify Your Email Address";
  const introText = isPasswordReset ? "Use the 6-digit verification code below to reset your password at Maheshram Dewangan & Bros." : "Thank you for registering with Maheshram Dewangan & Bros. Use the 6-digit verification code below to complete your sign-up.";
  const textBody = [
    "Maheshram Dewangan & Bros. \u2014 Handloom Heritage Since 1978",
    "",
    `${heading}`,
    introText,
    "",
    `Your 6-digit OTP code: ${otpCode}`,
    "Validity: 10 minutes",
    "",
    "For your security, never share this code with anyone. If you did not request this email, please ignore it."
  ].join("\n");
  const htmlBody = `
    <div style="font-family: Georgia, 'Times New Roman', serif; max-width: 540px; margin: 0 auto; background: #FCF9F5; border: 1px solid #e7e5e4; border-radius: 16px; overflow: hidden;">
      <div style="background: #881930; padding: 24px 28px; text-align: center;">
        <p style="margin: 0; color: #f5d0a9; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; font-family: Arial, sans-serif;">
          Handloom Heritage Since 1978
        </p>
        <h1 style="margin: 6px 0 0; color: #ffffff; font-size: 22px; font-weight: 700;">
          Maheshram Dewangan &amp; Bros.
        </h1>
      </div>
      <div style="padding: 28px; font-family: Arial, Helvetica, sans-serif; color: #292524;">
        <h2 style="margin: 0 0 10px; font-size: 18px; color: #1c1917;">${escapeHtml(heading)}</h2>
        <p style="margin: 0 0 22px; font-size: 14px; line-height: 1.6; color: #57534e;">
          ${escapeHtml(introText)}
        </p>
        <div style="background: #ffffff; border: 1px dashed #881930; border-radius: 12px; padding: 18px; text-align: center; margin-bottom: 20px;">
          <p style="margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: #78716c; font-weight: 700;">
            6-Digit Verification OTP
          </p>
          <p style="margin: 0; font-size: 32px; font-weight: 800; letter-spacing: 0.28em; color: #881930; font-family: 'Courier New', monospace;">
            ${safeOtp}
          </p>
        </div>
        <p style="margin: 0 0 8px; font-size: 12px; color: #57534e;">
          This verification code is valid for <strong>10 minutes</strong>.
        </p>
        <p style="margin: 0; font-size: 12px; color: #78716c;">
          For your security, do not share this OTP with anyone. If you did not request this verification, you can safely ignore this message.
        </p>
      </div>
    </div>
  `.trim();
  if (cfg.smtpUser && cfg.smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: cfg.smtpHost,
        port: cfg.smtpPort,
        secure: cfg.smtpSecure,
        auth: {
          user: cfg.smtpUser,
          pass: cfg.smtpPass
        },
        connectionTimeout: 1e4,
        greetingTimeout: 1e4,
        socketTimeout: 15e3
      });
      const fromAddress = cfg.smtpFrom || `Maheshram Dewangan & Bros. <${cfg.smtpUser}>`;
      await transporter.sendMail({
        from: fromAddress,
        to: cleanTo,
        subject,
        text: textBody,
        html: htmlBody
      });
      return {
        sent: true,
        provider: "smtp"
      };
    } catch (err) {
      const rawMsg = String(err?.message || "");
      const isAuthErr = err?.code === "EAUTH" || rawMsg.includes("Username and Password not accepted") || rawMsg.includes("Invalid login") || rawMsg.includes("535");
      return {
        sent: false,
        provider: "smtp",
        errorCode: "EMAIL_DELIVERY_FAILED",
        error: isAuthErr ? "SMTP login failed. If using Gmail, verify SMTP_USER and generate a 16-character Google App Password for SMTP_PASS." : "Unable to deliver OTP email via SMTP right now. Please verify your SMTP configuration and try again."
      };
    }
  }
  if (cfg.resendApiKey) {
    try {
      const fromAddress = cfg.resendFrom || cfg.smtpFrom || "Maheshram Dewangan & Bros. <onboarding@resend.dev>";
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cfg.resendApiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [cleanTo],
          subject,
          text: textBody,
          html: htmlBody
        })
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        const detail = typeof errData?.message === "string" && errData.message.length < 180 ? errData.message : "Email API rejected the delivery request.";
        return {
          sent: false,
          provider: "resend",
          errorCode: "EMAIL_DELIVERY_FAILED",
          error: `Unable to send OTP email: ${detail}`
        };
      }
      return {
        sent: true,
        provider: "resend"
      };
    } catch {
      return {
        sent: false,
        provider: "resend",
        errorCode: "EMAIL_DELIVERY_FAILED",
        error: "Network error while connecting to the email service. Please try again."
      };
    }
  }
  return {
    sent: false,
    provider: "none",
    errorCode: "EMAIL_NOT_CONFIGURED",
    error: "Email service credentials are missing."
  };
}
