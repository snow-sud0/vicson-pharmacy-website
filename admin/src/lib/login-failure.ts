const LOGIN_UNAVAILABLE_MESSAGE = "Sign-in is temporarily unavailable. Please try again later.";

export function loginFailure(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  const category = /Set (DATABASE_URL|ADMIN_EMAIL|ADMIN_NAME|ADMIN_PASSWORD|SESSION_SECRET)/.test(message)
    ? "configuration_error"
    : "service_error";

  return {
    status: 503 as const,
    body: { error: LOGIN_UNAVAILABLE_MESSAGE },
    logMessage: `[admin-login] ${category}`,
  };
}
