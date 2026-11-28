/**
 * Does nothing on the web: there, a live region announces a message (`role="alert"` or
 * `role="status"`), and React Native Web has no announcement with options.
 */
export function announce(_message: string): void {}
