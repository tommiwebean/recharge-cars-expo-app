import Head from 'expo-router/head';
import { renderRouter, waitFor } from 'expo-router/testing-library';

import { DocumentTitle } from '../DocumentTitle';

describe('DocumentTitle on the web', () => {
  it('sets the title of the document', async () => {
    // The app's entry wraps the router in the head provider; renderRouter alone does not.
    await renderRouter(
      { index: () => <DocumentTitle title="Learn about XC90 Recharge" /> },
      { wrapper: Head.Provider },
    );

    await waitFor(() => expect(document.title).toBe('Learn about XC90 Recharge'));
  });
});
