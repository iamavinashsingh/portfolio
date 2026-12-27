import { lazy } from "react";

const RETRY_KEY = "as_chunk_retried";

/**
 * Wraps React.lazy with a single automatic retry for flaky low-bandwidth networks,
 * plus one guarded reload if a newer deploy replaced an old chunk hash.
 */
export function lazyWithRetry(importer) {
  return lazy(async () => {
    try {
      const mod = await importer();
      try {
        sessionStorage.removeItem(RETRY_KEY);
      } catch {
        // ignore restricted storage
      }
      return mod;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 600));
      try {
        const mod = await importer();
        try {
          sessionStorage.removeItem(RETRY_KEY);
        } catch {
          // ignore
        }
        return mod;
      } catch (retryErr) {
        let alreadyRetried = false;
        try {
          alreadyRetried = sessionStorage.getItem(RETRY_KEY) === "1";
          if (!alreadyRetried) {
            sessionStorage.setItem(RETRY_KEY, "1");
            window.location.reload();
            return new Promise(() => {});
          }
        } catch {
          // fall through to ErrorBoundary
        }
        throw retryErr;
      }
    }
  });
}
