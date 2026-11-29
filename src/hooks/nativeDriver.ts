import { Platform } from 'react-native';

/**
 * Whether animations run on the native driver, off the JavaScript thread: on iOS and Android. React
 * Native Web has no native driver and warns when an animation asks for one.
 */
export const NATIVE_DRIVER = Platform.select({ web: false, default: true });
