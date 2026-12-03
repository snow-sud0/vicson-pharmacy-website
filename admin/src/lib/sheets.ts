import { JWT } from "google-auth-library";
import { parseSheetRow, type Enquiry } from "@/lib/db";

let authClient: JWT | undefined;

function getAuth() {
  if (authClient) return authClient;
  const rawCredentials = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
  if (!rawCredentials) throw new Error("Set GOOGLE_SERVICE_ACCOUNT_JSON for private enquiry access.");
  let credentials: { client_email?: string; private_key?: string };
  try {
    credentials = JSON.parse(rawCredentials);
  } catch {
    throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON must contain valid service-account JSON.");
  }
  if (!credentials.client_email || !credentials.private_key) {
    throw new Error("The Google service-account JSON must include client_email and private_key.");
  }
  authClient = new JWT({
    email: credentials.client_email,
    key: credentials.private_key.replace(/\\n/g, "\n"),
    scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
  });
  return authClient;
}

export async function getEnquiries(): Promise<Enquiry[]> {
  const spreadsheetId = process.env.GOOGLE_SHEET_ID;
  if (!spreadsheetId) throw new Error("Set GOOGLE_SHEET_ID for private enquiry access.");

  const range = process.env.GOOGLE_SHEET_RANGE || "Enquiries!A:G";
  const access = await getAuth().authorize();
  if (!access.access_token) throw new Error("Google service-account authorization did not return an access token.");
  const endpoint = new URL(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}`);
  endpoint.searchParams.set("valueRenderOption", "FORMATTED_VALUE");
  endpoint.searchParams.set("dateTimeRenderOption", "FORMATTED_STRING");
  const response = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${access.access_token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Private Google Sheet request failed (${response.status}). Check the service-account access and sheet range.`);
  const result = await response.json() as { values?: unknown[][] };
  const [headers, ...rows] = result.values || [];
  if (!headers?.length) return [];
  const names = headers.map((header) => String(header).trim().replace(/^\uFEFF/, "").toLowerCase());
  const parsed = rows.map((cells, index) => {
    const values = Object.fromEntries(names.map((name, column) => [name, String(cells[column] ?? "")]));
    return parseSheetRow(values, index);
  });
  return parsed.filter((row) => row.date && (row.name !== "Customer" || row.email || row.phone || row.message))
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}
