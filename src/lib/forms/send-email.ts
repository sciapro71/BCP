import "server-only";

/**
 * Envoi d'e-mails transactionnels via Resend.
 *
 * Volontairement honnête : si les variables d'environnement ne sont pas
 * configurées (voir .env.example), aucun envoi n'est simulé — la route API
 * renvoie `email_not_configured` et l'interface l'explique clairement au
 * visiteur en conservant sa saisie.
 */

export function isEmailConfigured(): boolean {
  return Boolean(
    process.env.RESEND_API_KEY &&
      process.env.CONTACT_TO_EMAIL &&
      process.env.CONTACT_FROM_EMAIL,
  );
}

export async function sendFormEmail({
  subject,
  replyTo,
  lines,
}: {
  subject: string;
  replyTo?: string;
  lines: Array<[label: string, value: string | number | undefined | null]>;
}): Promise<{ sent: boolean; error?: string }> {
  if (!isEmailConfigured()) {
    return { sent: false, error: "email_not_configured" };
  }

  const { Resend } = await import("resend");
  const resend = new Resend(process.env.RESEND_API_KEY);

  const rows = lines
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 14px 6px 0;color:#666;white-space:nowrap;vertical-align:top">${escapeHtml(
          label,
        )}</td><td style="padding:6px 0">${escapeHtml(String(value)).replaceAll("\n", "<br/>")}</td></tr>`,
    )
    .join("");

  const { error } = await resend.emails.send({
    from: process.env.CONTACT_FROM_EMAIL as string,
    to: process.env.CONTACT_TO_EMAIL as string,
    replyTo,
    subject,
    html: `<div style="font-family:Georgia,serif"><h2 style="font-weight:500">${escapeHtml(
      subject,
    )}</h2><table style="font-family:Helvetica,Arial,sans-serif;font-size:14px;border-collapse:collapse">${rows}</table><p style="color:#999;font-size:12px;margin-top:24px">Message reçu via le site Bourgogne Cars Prestige.</p></div>`,
  });

  if (error) {
    console.error("[send-email] Échec de l'envoi Resend:", error);
    return { sent: false, error: "send_failed" };
  }
  return { sent: true };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
