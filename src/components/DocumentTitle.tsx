type Props = { title: string };

/**
 * The document title on the web. iOS and Android have none, so this renders nothing. It does not
 * use `expo-router/head` here: on iOS, that publishes the screen as a user activity for Handoff
 * and Spotlight.
 */
export function DocumentTitle(_props: Props) {
  return null;
}
