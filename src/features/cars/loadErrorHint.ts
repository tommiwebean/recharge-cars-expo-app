import type { LoadErrorKind } from './api/loadError';

const CHECK_CONNECTION = 'Check your connection and try again.';
const TRY_LATER = 'The car data is not available right now. Try again later.';

/**
 * What to do after a failed load. A connection problem can pass at once; a server error, invalid
 * data or an unexpected error will not change on the next try.
 */
export function loadErrorHint(kind: LoadErrorKind): string {
  switch (kind) {
    case 'network':
    case 'timeout':
      return CHECK_CONNECTION;
    case 'http':
    case 'invalid-data':
    case 'unknown':
      return TRY_LATER;
  }
}
