import type { LoadErrorKind } from '../api/loadError';
import { loadErrorHint } from '../loadErrorHint';

const CHECK_CONNECTION = 'Check your connection and try again.';
const TRY_LATER = 'The car data is not available right now. Try again later.';

describe('loadErrorHint', () => {
  it.each<[LoadErrorKind, string]>([
    ['network', CHECK_CONNECTION],
    ['timeout', CHECK_CONNECTION],
    ['http', TRY_LATER],
    ['invalid-data', TRY_LATER],
    ['unknown', TRY_LATER],
  ])('tells the user what to do after a %s failure', (kind, hint) => {
    expect(loadErrorHint(kind)).toBe(hint);
  });
});
