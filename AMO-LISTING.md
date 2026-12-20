# ZenTab listing

## Add-on name

ZenTab

## Summary

A container-aware new tab with separate app docks, modes, widgets, notes, and wallpapers.

## Description

ZenTab replaces your new tab page with a clock, wallpaper, and a dock of your saved apps. Keep work and personal shortcuts in different modes, and assign Firefox containers to a mode, app folder, or individual shortcut. For one-time changes, right-click a shortcut and choose Open in container.

Find saved apps as you type. Web searches use your browser’s default search engine. Add notes, weather, calendar and other widgets as needed. ZenTab also includes an optional on-device wallpaper depth engine.

ZenTab is an independent MIT-licensed fork of BetterTab by Rahul Codes. This edition adds container-aware navigation to the dock, app folders, web searches, and supported widget links. It targets desktop Firefox 148+ and Zen Browser. In Zen, set `zen.urlbar.replace-newtab` to `false` if Zen’s own new-tab interface still appears.

See the privacy policy for local storage, optional sign-ins, and network requests.

## Listing fields

- Suggested URL slug: `zentab-containers`.
- Category — Appearance. Add Tabs if the submission form offers it.
- License — MIT.
- Homepage — https://github.com/milankumawat01/better-tab/tree/codex/zentab-amo
- Support website — Optional. Use a public support address or tracker you control.
- Privacy policy — Paste the full text from PRIVACY.md.
- Public listing only — Select On this site for this version.

## Notes for reviewers

This is a new public listing with the add-on ID `zentab@milankumawat01.github.io`. ZenTab is an independent fork of BetterTab and adds Firefox container routing for modes, folders, shortcuts, web searches, and supported widget links. The review ZIP includes source and build instructions. The ONNX Runtime Web 1.31.1 files are unmodified and were copied from the official package at https://registry.npmjs.org/onnxruntime-web/-/onnxruntime-web-1.31.1.tgz. Its readable release source is https://github.com/microsoft/onnxruntime/tree/v1.31.1. The packaged ORT loader can accept configurable URLs, but this extension points it at the packaged modules only. The extension CSP limits network connections to its own origin and HTTPS. User-provided markup is sanitized with Firefox’s built-in HTML Sanitizer API.

No login is needed to test the new tab override, dock, containers, notes, or wallpaper engine. In desktop Firefox, create a container, open a new tab, and assign that container to a shortcut. Open the shortcut and check Firefox’s container indicator. Optional account widgets appear when the reviewer adds them. The new tab itself does not require any account.
