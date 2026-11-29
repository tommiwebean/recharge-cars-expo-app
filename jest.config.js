// Three projects, because the web build renders different elements and roles than iOS and Android:
// - ios runs every *.test.ts(x) against React Native (React Native Testing Library);
// - android runs only *.test.android.ts(x), for the controls that Android presents differently
//   from iOS, such as the pagination dots;
// - web runs only *.test.web.ts(x), with React Native Web rendered into jsdom (React Testing
//   Library). A platform suffix must follow "test" for jest-expo to tell the platforms apart.
const shared = {
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/e2e/'],
};

module.exports = {
  projects: [
    { ...shared, displayName: 'ios', preset: 'jest-expo/ios' },
    {
      ...shared,
      displayName: 'android',
      preset: 'jest-expo/android',
      testMatch: ['**/?(*.)+(spec|test).android.[jt]s?(x)'],
    },
    {
      ...shared,
      displayName: 'web',
      preset: 'jest-expo/web',
      testMatch: ['**/?(*.)+(spec|test).web.[jt]s?(x)'],
      moduleNameMapper: {
        ...shared.moduleNameMapper,
        // React Native 0.87 dropped this package, which react-native-svg still imports on the web.
        // Expo's Metro resolves it to React Native Web's registry until SDK 59; Jest needs the same.
        '^@react-native/assets-registry/registry(\\.js)?$': 'react-native-web/asset-registry',
      },
    },
  ],
  // Coverage settings only work at the root; projects ignore them.
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/__tests__/**', '!src/**/__fixtures__/**'],
  coverageReporters: ['text-summary', 'lcov'],
  coverageThreshold: {
    global: { statements: 85, branches: 85, functions: 85, lines: 85 },
    // Feature code carries the app's logic, so it is held to more. A path threshold also takes
    // its files out of the global one.
    './src/features/': { statements: 90, branches: 90, functions: 90, lines: 90 },
  },
};
