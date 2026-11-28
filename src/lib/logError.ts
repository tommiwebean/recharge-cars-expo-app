// The one module that writes to the console, so a monitoring service can be added in one place.

/** Reports an error, with where it happened: a failed load, or a screen that failed to render. */
export function logError(context: string, error: unknown): void {
  console.error(`[${context}]`, error);
}

/** Reports a problem the app recovered from, such as invalid cars that were skipped. */
export function logWarning(context: string, message: string): void {
  console.warn(`[${context}] ${message}`);
}
