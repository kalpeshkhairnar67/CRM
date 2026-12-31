export async function retryUnauthorized(
  response: Response,
  authenticated: boolean,
  sendWithToken: (token: string) => Promise<Response>,
  refreshSession: () => Promise<{ accessToken: string }>,
  expireSession: () => void,
): Promise<Response> {
  if (!authenticated || response.status !== 401) return response;

  try {
    const refreshed = await refreshSession();
    const retry = await sendWithToken(refreshed.accessToken);
    if (retry.status === 401) expireSession();
    return retry;
  } catch (cause) {
    if (cause instanceof Error && 'status' in cause && cause.status === 401) {
      expireSession();
    }
    throw cause;
  }
}
