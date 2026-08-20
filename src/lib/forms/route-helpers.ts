import "server-only";

import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import type { FormApiResponse } from "./schemas";
import { sendFormEmail } from "./send-email";

/**
 * Fabrique de handler POST commun aux trois formulaires : validation zod,
 * puis envoi e-mail — sans jamais simuler un succès si l'envoi est
 * impossible.
 */
export function createFormHandler<T>({
  schema,
  subject,
  toLines,
  replyTo,
}: {
  schema: ZodType<T>;
  subject: (data: T) => string;
  toLines: (data: T) => Array<[string, string | number | undefined | null]>;
  replyTo: (data: T) => string | undefined;
}) {
  return async function POST(request: Request): Promise<NextResponse<FormApiResponse>> {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          ok: false as const,
          reason: "validation" as const,
          message: "Requête illisible.",
        },
        { status: 400 },
      );
    }

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "_";
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return NextResponse.json(
        {
          ok: false as const,
          reason: "validation" as const,
          fieldErrors,
          message: "Certains champs sont invalides.",
        },
        { status: 422 },
      );
    }

    const result = await sendFormEmail({
      subject: subject(parsed.data),
      replyTo: replyTo(parsed.data),
      lines: toLines(parsed.data),
    });

    if (!result.sent) {
      const notConfigured = result.error === "email_not_configured";
      return NextResponse.json(
        {
          ok: false as const,
          reason: notConfigured
            ? ("email_not_configured" as const)
            : ("send_failed" as const),
          message: notConfigured
            ? "L'envoi d'e-mails n'est pas encore activé sur ce site. Votre saisie est conservée à l'écran : contactez-nous directement ou réessayez plus tard."
            : "L'envoi a échoué. Votre saisie est conservée à l'écran : merci de réessayer dans quelques instants.",
        },
        { status: notConfigured ? 503 : 502 },
      );
    }

    return NextResponse.json({ ok: true as const });
  };
}
