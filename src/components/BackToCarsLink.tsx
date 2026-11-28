import { Platform } from 'react-native';

import { TextLink } from './ui/TextLink';

/**
 * On iOS and Android, returning to the list pops the stack to the list that is already there; a
 * plain link would push a second list, and the back gesture would then return to the car page.
 * The web keeps a plain link, which adds a page to the browser's history, as links do.
 */
const DISMISS_TO_LIST = Platform.select({ web: false, default: true });

/** The way back from a car page to the car list. */
export function BackToCarsLink() {
  return (
    <TextLink href="/" dismissTo={DISMISS_TO_LIST}>
      Back to all cars
    </TextLink>
  );
}
