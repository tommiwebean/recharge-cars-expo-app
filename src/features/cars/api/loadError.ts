/** How loading the cars failed; it decides the message the user sees and whether to retry. */
type CarsLoadErrorKind = 'network' | 'timeout' | 'http' | 'invalid-data';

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
