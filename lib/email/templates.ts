const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ESCAPES[c]);

function layout(title: string, body: string, cta: string, url: string) {
  const safeUrl = escape(url);
  return `<!doctype html><html><body style="font-family:system-ui,sans-serif;background:#f6f6f6;padding:24px">
  <div style="max-width:480px;margin:auto;background:#fff;border-radius:8px;padding:32px">
    <h1 style="font-size:20px;margin:0 0 16px">${escape(title)}</h1>
    <p style="color:#444;line-height:1.5">${body}</p>
    <p style="margin:24px 0"><a href="${safeUrl}" style="background:#111;color:#fff;padding:12px 20px;border-radius:6px;text-decoration:none">${escape(cta)}</a></p>
    <p style="color:#888;font-size:12px">If the button doesn't work, paste this link into your browser:<br>${safeUrl}</p>
    <p style="color:#888;font-size:12px">If you didn't request this, you can ignore this email.</p>
  </div></body></html>`;
}

export function verificationEmail(name: string | null | undefined, url: string) {
  const greeting = name ? `Hi ${escape(name)}, please` : "Please";
  return {
    subject: "Verify your email for Reflecto",
    html: layout(
      "Confirm your email",
      `${greeting} confirm your email address to finish setting up your Reflecto account. This link expires in 1 hour.`,
      "Verify email",
      url
    ),
    text: `Confirm your email for Reflecto: ${url}\n\nThis link expires in 1 hour.`,
  };
}

export function existingAccountEmail(loginUrl: string, resetUrl: string) {
  return {
    subject: "You already have a Reflecto account",
    html: layout(
      "You already have an account",
      `Someone tried to create a Reflecto account with this email, but one already exists. If that was you, sign in instead. Forgot your password? <a href="${escape(resetUrl)}">Reset it here</a>.`,
      "Sign in",
      loginUrl
    ),
    text: `Someone tried to create a Reflecto account with this email, but one already exists.\n\nSign in: ${loginUrl}\nReset your password: ${resetUrl}`,
  };
}

export function resetPasswordEmail(url: string) {
  return {
    subject: "Reset your Reflecto password",
    html: layout(
      "Reset your password",
      "We received a request to reset your password. This link expires in 30 minutes.",
      "Reset password",
      url
    ),
    text: `Reset your Reflecto password: ${url}\n\nThis link expires in 30 minutes.`,
  };
}
