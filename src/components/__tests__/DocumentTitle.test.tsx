import { render, screen } from '@testing-library/react-native';

import { DocumentTitle } from '../DocumentTitle';

describe('DocumentTitle', () => {
  it('renders nothing on iOS and Android, which have no document title', async () => {
    await render(<DocumentTitle title="Learn about XC90 Recharge" />);

    expect(screen.toJSON()).toBeNull();
  });
});
