import { render } from '@testing-library/react-native';

import { DocumentTitle } from '../DocumentTitle';
import { ErrorScreen } from '../ErrorScreen';

jest.mock('../DocumentTitle', () => ({ DocumentTitle: jest.fn(() => null) }));
jest.mock('@/lib/logError');

describe('ErrorScreen', () => {
  it('titles the document "Something went wrong"', async () => {
    await render(<ErrorScreen error={new Error('Render failed')} retry={async () => {}} />);

    expect(jest.mocked(DocumentTitle).mock.calls[0]?.[0]).toEqual({
      title: 'Something went wrong',
    });
  });
});
