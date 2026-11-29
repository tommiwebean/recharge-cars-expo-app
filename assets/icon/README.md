# App icon

The app's icon is a wheel with a five-spoke rim and a W on its hub. The SVG files here are its
sources, and the PNG files in `assets/` that `app.json` uses were made from them:

| PNG file                      | Source                | Used for                                                 |
| ----------------------------- | --------------------- | -------------------------------------------------------- |
| `icon.png`                    | `icon-light.svg`      | The app icon, and iOS in light mode                      |
| `icon-dark.png`               | `icon-dark.svg`       | iOS in dark mode. iOS makes the tinted icon itself       |
| `android-icon-foreground.png` | `icon-light.svg`      | Android's adaptive icon: the wheel                       |
| `android-icon-background.png` | `icon-light.svg`      | Android's adaptive icon: the background behind the wheel |
| `android-icon-monochrome.png` | `icon-monochrome.svg` | Android's themed icon, which the system tints            |
| `favicon.png`                 | `icon-light.svg`      | The web                                                  |

On Android, the wheel is 52 dp wide in the middle of the 108 dp layer, inside the middle 66 dp that
no mask cuts.
