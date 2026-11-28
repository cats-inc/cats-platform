# Cats Mobile

Cats Mobile is the Expo shell bundled by Desktop for LAN and remote pairing.

## Build

From `cats-platform/`:

```bash
npm run build:mobile:check
```

That installs `mobile/` dependencies, runs the mobile boundary/typecheck, and
exports iOS + Android bundles into `build/mobile/`.

## Desktop Pairing

Desktop pairing is documented in
[`docs/setup-guide.md`](../docs/setup-guide.md#mobile-pairing-desktop).

Open the QR with Expo Go for SDK 58. Desktop serves a static JavaScript
export compatible with Expo Go's self-hosted update loading.

Desktop shows a LAN QR and, when available, a remote Expo Go QR. An HTTPS
origin from Desktop Remote Access uses `exps://`. Expo Go downloads the
bundle from the selected origin, and the manifest supplies that origin for
Cats Mobile API calls.

The Expo export uses temporary source maps to collect third-party notices.
The maps are removed before packaging and `THIRD-PARTY-NOTICES.txt` ships
with the bundles. The build uses package license files when available and
retains the notices for the vendored icon and React Helmet code.

The license fallbacks in `licenses/` come from the exact upstream sources
below. The vendored font matches the `@mdi/font` 7.4.47 webfont byte for byte.

- [Expo MIT license](https://github.com/expo/expo/blob/dd4e87727c4ef32ac5d8a7b5a42fd80da254140f/LICENSE)
- [Standard Navigation MIT declaration](https://github.com/react-navigation/standard-navigation/blob/0016fae7800b9f27bab91326697b740a6d2266dc/package.json)
- [Material Design Icons 7.4.47](https://www.npmjs.com/package/@mdi/font/v/7.4.47)
  and [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0)
