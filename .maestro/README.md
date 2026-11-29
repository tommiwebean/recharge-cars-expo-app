# Native end-to-end flows

[Maestro](https://maestro.dev) flows that drive the release builds of the app on an iOS Simulator
and an Android Emulator. They check what unit tests can only approximate: the native navigation
stack, links into the app, swipes and the pagination dots.

| Flow                   | What it checks                                                                                                                                     |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `browse.yaml`          | A swipe moves the row by one card, a pagination dot brings its car into view, and the selected dot follows the row                                 |
| `filter.yaml`          | A chip shows the cars of its body type and All every car; a link with a filter, `rechargecars://?bodyType=estate`, starts the app filtered         |
| `car-pages.yaml`       | "Back to all cars" returns to the list, and the system's way back then does not open the car page again; a link to a car page opens it on the list |
| `unknown-address.yaml` | An unknown address shows the not-found page, whose link leads to the list                                                                          |

They are not part of CI: a release build and an emulator take tens of minutes per run. Run them
before a release, and after a change to navigation, links or native behaviour.

## Install

- **Maestro** needs Java 17 or later:
  `curl -Ls "https://get.maestro.mobile.dev" | bash`.
- **iOS:** Xcode with an iOS Simulator, and CocoaPods.
- **Android:** Android Studio with an emulator, and `ANDROID_HOME` pointing to the Android SDK.

## Run

1. Start a simulator or an emulator, and find its id: `xcrun simctl list devices booted` or
   `adb devices`.
2. Build the release app and install it. The build generates `ios/` or `android/`, which git
   ignores.
   - **iOS:** `npx expo run:ios --configuration Release --device <simulator id>`. Once the app has
     opened, the command goes on to show its logs; stop it then.
   - **Android:** build the native code only for the emulator's architecture, which
     `adb shell getprop ro.product.cpu.abi` gives, such as `arm64-v8a`:

     ```bash
     npx expo prebuild --platform android
     (cd android && ./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a)
     adb install -r android/app/build/outputs/apk/release/app-release.apk
     ```

     `npx expo run:android --variant release` builds for all four architectures in
     `android/gradle.properties`, which takes much more time and disk space.

3. Run the flows: `maestro --device <id> test .maestro`.
4. Restore the npm scripts. The build rewrites `ios` and `android` in `package.json` to run native
   builds:
   `npm pkg set scripts.android="expo start --android" scripts.ios="expo start --ios"`

The flows read the screen as a screen reader does, by accessible names such as
"XC90 Recharge plug-in hybrid, 1 of 8".

Maestro cannot make the swipe from the screen's left edge that goes back on iOS: its swipe does not
start the system's gesture. On iOS the flows therefore go back with "Back to all cars", and the
navigation tests (`src/__tests__/navigation.test.tsx`) check what the stack holds. On Android they
press the system's back button.
