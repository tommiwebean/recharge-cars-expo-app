import { StyleSheet, Text } from 'react-native';

import { theme } from '@/theme';

import { BackToCarsLink } from './BackToCarsLink';
import { DocumentTitle } from './DocumentTitle';
import { Heading } from './ui/Heading';
import { TextScreen } from './ui/TextScreen';

const TITLE = 'Page not found';

/** The page for an address that the app does not have. */
export function NotFoundScreen() {
  return (
    <TextScreen>
      {/* The static export leaves out the not-found route's generateMetadata, so the title comes
          from here. */}
      <DocumentTitle title={TITLE} />
      <Heading level={1} style={styles.heading}>
        {TITLE}
      </Heading>
      <Text style={styles.body}>There is no page at this address.</Text>
      <BackToCarsLink />
    </TextScreen>
  );
}

const styles = StyleSheet.create({
  heading: { ...theme.typography.heading, color: theme.colors.text.primary },
  body: { ...theme.typography.body, color: theme.colors.text.primary },
});
