# Muse Live Avatar Auto-Downloader

A userscript that automatically records and downloads the Muse live avatar video + audio feed when you open a Muse call page.

## What it does

Watches `https://muse.ai/*` for the live avatar `<video>` element, grabs its video + audio `MediaStream` (including Muse's hidden call-audio element), and records it with the browser's `MediaRecorder` as soon as the stream goes live. When the stream ends (or you click End Call / manually trigger the save), it downloads a timestamped file:

```
muse-avatar-2024-01-15_14-30-05.webm   (or .mp4, depending on browser support)
```

- Picks the first supported MIME type (vp9/opus → vp8/opus → webm → mp4)
- Auto-starts on `playing` / `loadedmetadata`, polls every second to catch streams that don't mutate the DOM
- Stops automatically when the video disappears, the source stream changes, or the track ends
- Registers a Tampermonkey/Violentmonkey menu command: **"Save current avatar recording now"**

## Install

1. Install a userscript manager — [Tampermonkey](https://www.tampermonkey.net/), [Violentmonkey](https://violentmonkey.github.io/), or [Greasemonkey](https://www.greasespot.org/).
2. Install the script from one of:
   - **GreasyFork** — https://greasyfork.org/en/scripts/... (link once published)
   - **OpenUserJS** — https://openuserjs.org/... (link once published)
   - **Raw GitHub** — `userscript.js` in this repo (install via your manager's "Install from URL")
3. Open any Muse call page (`https://muse.ai/*`). Recording starts automatically when the avatar video goes live.

## Usage

| Action | Result |
|---|---|
| Join/start a Muse call | Recording begins automatically once the avatar video plays |
| End the call | Recording stops and the file downloads automatically |
| Menu → "Save current avatar recording now" | Forces an immediate save of whatever has been captured so far |

Files are named `muse-avatar-<YYYY-MM-DD_HH-MM-SS>.<webm\|mp4>` and saved to your default downloads folder.

## Credits

Original work by **[alston808](https://github.com/alston808)**.

No prior Muse live avatar downloader userscript was found on GreasyFork, OpenUserJS, or GitHub, so this is an original creation — it's all alston808.

## Sharing / publishing

### GreasyFork

1. Go to https://greasyfork.org and sign in.
2. Click **New script** → fill in the form:
   - **Name:** Muse Live Avatar Auto-Downloader
   - **Description:** Automatically records and downloads the Muse live avatar video + audio feed.
   - **Namespace:** `https://muse.ai/`
   - **Match:** `https://muse.ai/*`
   - **Grant:** `GM_registerMenuCommand`
   - **Version:** `1.1.1`
3. Paste the entire `userscript.js` (including the `// ==UserScript==` metadata block) into the code box.
4. Add tags: `muse.ai`, `avatar`, `recorder`, `download`, `video`.
5. Submit for review. Once approved, your script gets a public page and an `install` URL users can click in their manager.

### OpenUserJS

1. Sign in at https://openuserjs.org.
2. Click **Create Script** → **New script**.
3. Paste the full `userscript.js` body.
4. Set the same metadata fields as above (name, namespace, match, grant, version).
5. Publish. OpenUserJS hosts the script and provides an install link and a raw URL you can link from GitHub.

### GitHub (this repo)

- Commit `userscript.js` + this `README.md`.
- Users install via their manager by pointing it at the raw file:
  `https://github.com/alston808/muse-live-avatar-dl/raw/main/userscript.js`
- Tag releases (e.g. `v1.1.0`) so managers can check for updates.

### Userscripts (userscripts.mirror)

If you mean the legacy **userscripts.org** mirror scene, most traffic has moved to GreasyFork and OpenUserJS — publish there first, then mirror the raw GitHub link if you want.

## Metadata block (edit here to re-publish)

```js
// ==UserScript==
// @name         Muse Live Avatar Auto-Downloader
// @namespace    https://muse.ai/
// @version      1.1.1
// @description  Automatically records and downloads the Muse live avatar video + audio feed.
// @author       alston808
// @match        https://muse.ai/*
// @grant        GM_registerMenuCommand
// @run-at       document-idle
// @homepageURL   https://github.com/alston808/muse-live-avatar-dl
// @supportURL    https://github.com/alston808/muse-live-avatar-dl/issues
// @updateURL     https://raw.githubusercontent.com/alston808/muse-live-avatar-dl/main/userscript.js
// @downloadURL   https://raw.githubusercontent.com/alston808/muse-live-avatar-dl/main/userscript.js
// ==/UserScript==
```

Change `@version` and push a new commit/tag each time you update; most managers poll the `@updateURL` / raw URL for new versions automatically if you declare one.

## License

This userscript is licensed under **CC BY 4.0** (Creative Commons Attribution 4.0 International).

- You are free to share and adapt it, even commercially, as long as you give appropriate credit to [alston808](https://github.com/alston808) and link to the license.
- Full legal code: https://creativecommons.org/licenses/by/4.0/
- See `LICENSE` in this repository.

No warranty — use at your own risk. Respect Muse's terms of service and only record calls you're permitted to record.
