# ModeHarbor

ModeHarbor is an independent, MIT-licensed fork of [BetterTab](https://github.com/rahul-codes-insta/better-tab) for desktop Firefox and Zen Browser. Credit for the original design and implementation goes to Rahul Codes, with additional work by the BetterTab contributors.

ModeHarbor replaces the browser’s new tab page with a clock and wallpaper, saved app shortcuts, separate modes, widgets, and local notes. Its Firefox container support lets you assign a container to a shortcut, app folder, or mode and choose a different container from the shortcut’s right-click menu. Web searches use the browser’s default search engine.

## Build

Use Node.js 22 or later and run `node scripts/package.mjs firefox` from the repository root. The script copies the source files into `dist/firefox` without minification or npm installation. ZIP the contents of that folder so `manifest.json` is at the archive root. Do not change the Firefox add-on ID when packaging an update.

Desktop Firefox 148 or later is required for its built-in HTML sanitizer. This release targets desktop. In Zen, set `zen.urlbar.replace-newtab` to `false` to show the new tab page. Mozilla Add-ons handles updates for the listed build.

## Source and attribution

- BetterTab and ModeHarbor are distributed under the [MIT license](LICENSE).
- The bundled ONNX Runtime Web 1.31.1 files are copied unchanged from [the official npm package](https://www.npmjs.com/package/onnxruntime-web/v/1.31.1). Its [release source](https://github.com/microsoft/onnxruntime/tree/v1.31.1) and [license](vendor/ort/LICENSE) are available.
- [Read the privacy policy](PRIVACY.md).
