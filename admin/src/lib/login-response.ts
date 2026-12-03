type LoginResponseResult = { ok: true } | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function parseLoginResponse(response: Pick<Response, "ok" | "status" | "text">): Promise<LoginResponseResult> {
  const raw = await response.text().catch(() => "");
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    payload = undefined;
  }

  if (!response.ok) {
    const serverMessage = isRecord(payload) && typeof payload.error === "string" ? payload.error.trim() : "";
    if (serverMessage) return { ok: false, error: serverMessage };
    if (response.status >= 500) return { ok: false, error: "Sign-in is temporarily unavailable. Please try again later." };
    return { ok: false, error: "Sign-in failed. Please check your email and password." };
  }

  if (isRecord(payload) && payload.ok === true) return { ok: true };
  return { ok: false, error: "The sign-in service returned an invalid response. Please try again." };
}
