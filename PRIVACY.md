# ModeHarbor privacy policy

ModeHarbor has no operator-run service that receives your data. Its extension code does not send analytics or crash reports. ModeHarbor stores app shortcuts, mode and container assignments, notes, settings, wallpapers, and streaming progress in your browser. Backup files you export are created locally. Private windows are disabled for this extension.

## Network requests

- **App shortcuts and icons.** ModeHarbor can request the shortcut page and its icons. Depending on the lookup, the shortcut’s domain or app name may also be sent to Google’s favicon service, Apple’s app lookup, or Brandfetch if you configure it. Custom image URLs are requested from their hosts.
- **Search.** When you submit a web search, ModeHarbor hands the query to Firefox’s search API. Your browser sends it to your configured default search provider. Typing to find saved apps runs locally.
- **Weather.** If you use weather, Open-Meteo receives the city search or location coordinates you choose. Browser language is sent for city suggestions only if you grant the optional technical-data permission.
- **Gmail and other widgets.** If you add the Gmail Accounts widget, it requests Gmail’s inbox feed with your existing Gmail session to identify signed-in accounts. Google account buttons may include the selected account address when opening Google. Configured calendar feed URLs, GitHub usernames, Pinterest credentials, and GitLab or Jira credentials are sent to their corresponding services for the widgets you connect. A private calendar feed URL can contain an access token. Extension requests use HTTPS.
- **Keep Watching.** Streaming progress stays in the browser. Poster images load from the source indicated by the streaming service. You can turn Keep Watching off in settings.
- **Wallpaper engine.** The optional depth model downloads from Hugging Face. Photos are processed on your device.

You can disable weather or watch tracking, remove a widget, or disconnect an account in its settings. Firefox manages add-on updates and privacy permissions for the public build.

Use the publisher contact on the Mozilla Add-ons listing for privacy questions. Keep credentials and private calendar URLs private.
