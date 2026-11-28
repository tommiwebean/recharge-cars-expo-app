/** How loading the cars failed; it decides the message the user sees and whether to retry. */
type CarsLoadErrorKind = 'network' | 'timeout' | 'http' | 'invalid-data';

/** The kind of any load failure: `unknown` for an error that the car loading did not classify. */
export type LoadErrorKind = CarsLoadErrorKind | 'unknown';

type Options = {
  /** The HTTP status of a response that was not successful. */
  status?: number;
  /** The underlying error, kept for logging. */
  cause?: unknown;
};

/** A failure to load the cars, classified so that the app can explain it and decide on a retry. */
export class CarsLoadError extends Error {
  readonly kind: CarsLoadErrorKind;
  readonly status: number | undefined;

  constructor(kind: CarsLoadErrorKind, message: string, { status, cause }: Options = {}) {
    super(message, { cause });
    this.name = 'CarsLoadError';
    this.kind = kind;
    this.status = status;
  }
}

/** Classifies any error, so that a screen can explain it without knowing where it came from. */
export function getLoadErrorKind(error: unknown): LoadErrorKind {
  return error instanceof CarsLoadError ? error.kind : 'unknown';
}
