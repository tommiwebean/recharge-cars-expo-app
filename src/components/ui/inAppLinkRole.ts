import { Platform } from 'react-native';

/**
 * The role of a link to another screen of the app. On the web it is a link, rendered as `<a href>`.
 * On iOS and Android it is a button: screen readers present a link there as something that opens
 * a web page, and native apps move between their own screens with buttons.
 */
export const inAppLinkRole = Platform.select({ web: 'link', default: 'button' } as const);
