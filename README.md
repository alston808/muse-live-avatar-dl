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
   - **GreasyFork** — https://greasyfork.org/en/scripts/610946-muse-live-avatar-auto-downloader (live)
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

## License

This userscript is licensed under **CC BY 4.0** (Creative Commons Attribution 4.0 International).

- You are free to share and adapt it, even commercially, as long as you give appropriate credit to [alston808](https://github.com/alston808) and link to the license.
- Full legal code: https://creativecommons.org/licenses/by/4.0/
- See `LICENSE` in this repository.

No warranty — use at your own risk. Respect Muse's terms of service and only record calls you're permitted to record.
