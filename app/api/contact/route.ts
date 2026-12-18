import { NextResponse } from "next/server";

const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const DEFAULT_CONTACT_TO_PHONE = "+33781990761";
const SMS_MAX_CHARS = 600;

// Limite anti-spam en mémoire (par instance serveur).
const hits = new Map<string, number[]>();

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string, now: number): boolean {
  const recent = (hits.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS,
  );
  if (recent.length >= RATE_LIMIT_MAX) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);

  if (hits.size > 5000) {
    for (const [key, times] of hits) {
      if (times.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) hits.delete(key);
    }
  }
  return false;
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
}

function formatPhone(raw: string): string {
  const compact = raw.replace(/[\s.-]/g, "");
  if (/^0\d{9}$/.test(compact)) {
    return compact.replace(/(\d{2})(?=\d)/g, "$1 ").trim();
  }
  if (/^\+33\d{9}$/.test(compact)) {
    const rest = compact.slice(3);
    return `+33 ${rest[0]} ${rest.slice(1).replace(/(\d{2})(?=\d)/g, "$1 ").trim()}`;
  }
  return raw;
}

function buildSmsBody(
  firstName: string,
  lastName: string,
  subject: string,
  phone: string,
  email: string,
  description: string,
): string {
  const lines = [
    subject,
    "",
    `${firstName} ${lastName}`,
    formatPhone(phone),
    ...(email ? [email] : []),
    "",
    description,
  ];
  const body = lines.join("\n");
  if (body.length <= SMS_MAX_CHARS) return body;
  return body.slice(0, SMS_MAX_CHARS - 1).trimEnd() + "…";
}

export async function POST(request: Request) {
  let payload: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object") throw new Error("invalid");
    payload = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Requête invalide." },
      { status: 400 },
    );
  }

  // Honeypot : les robots remplissent ce champ caché, on répond OK sans rien envoyer.
  if (clean(payload.website).length > 0) {
    return NextResponse.json({ ok: true });
  }

  const now = Date.now();
  if (isRateLimited(clientIp(request), now)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Trop de messages envoyés. Réessaie dans quelques minutes, ou écris-nous par e-mail.",
      },
      { status: 429 },
    );
  }

  const firstName = clean(payload.firstName);
  const lastName = clean(payload.lastName);
  const subject = clean(payload.subject);
  const phone = clean(payload.phone);
  const email = clean(payload.email);
  const description = clean(payload.description);

  if (firstName.length < 1 || firstName.length > 50) {
    return NextResponse.json(
      { ok: false, error: "Indique ton prénom (1 à 50 caractères)." },
      { status: 400 },
    );
  }
  if (lastName.length < 1 || lastName.length > 50) {
    return NextResponse.json(
      { ok: false, error: "Indique ton nom (1 à 50 caractères)." },
      { status: 400 },
    );
  }
  if (subject.length < 2 || subject.length > 100) {
    return NextResponse.json(
      { ok: false, error: "Indique un objet (2 à 100 caractères)." },
      { status: 400 },
    );
  }
  if (phone.length < 6 || phone.length > 30) {
    return NextResponse.json(
      { ok: false, error: "Indique un numéro de téléphone valide." },
      { status: 400 },
    );
  }
  if (email && (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return NextResponse.json(
      { ok: false, error: "Indique une adresse e-mail valide (ou laisse le champ vide)." },
      { status: 400 },
    );
  }
  if (description.length < 5 || description.length > 1000) {
    return NextResponse.json(
      { ok: false, error: "Ta description doit contenir entre 5 et 1000 caractères." },
      { status: 400 },
    );
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID?.trim();
  const fromNumber = process.env.TWILIO_FROM_NUMBER?.trim();
  const toPhone =
    process.env.CONTACT_TO_PHONE?.trim() || DEFAULT_CONTACT_TO_PHONE;

  if (!accountSid || !authToken || (!messagingServiceSid && !fromNumber)) {
    console.error("[contact] Configuration Twilio incomplète.");
    return NextResponse.json(
      {
        ok: false,
        error:
          "L'envoi de messages est momentanément indisponible. Écris-nous par e-mail.",
      },
      { status: 503 },
    );
  }

  const params = new URLSearchParams();
  params.set("To", toPhone);
  if (messagingServiceSid) {
    params.set("MessagingServiceSid", messagingServiceSid);
  } else if (fromNumber) {
    params.set("From", fromNumber);
  }
  params.set(
    "Body",
    buildSmsBody(firstName, lastName, subject, phone, email, description),
  );

  try {
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(accountSid)}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
        cache: "no-store",
      },
    );

    if (!response.ok) {
      let code: unknown = null;
      try {
        code = ((await response.json()) as { code?: unknown }).code ?? null;
      } catch {
        // ignore
      }
      console.error("[contact] Twilio a refusé l'envoi.", {
        status: response.status,
        code,
      });
      return NextResponse.json(
        {
          ok: false,
          error:
            "Le message n'a pas pu être envoyé. Réessaie dans un instant, ou écris-nous par e-mail.",
        },
        { status: 502 },
      );
    }
  } catch (error) {
    console.error("[contact] Erreur réseau Twilio.", {
      message: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json(
      {
        ok: false,
        error:
          "Le message n'a pas pu être envoyé. Réessaie dans un instant, ou écris-nous par e-mail.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
