# SRT structure checker

A small, browser-only checker for existing SubRip (`.srt`) files. [Open the public checker](https://jackjordan.github.io/srt-structure-checker/) or open `index.html` locally. No account or upload is required. The tool flags numbering and timestamp problems, overlaps, empty cues, gaps over five seconds, and a simple Chinese reading-speed heuristic. Review flags are not proof that the media is wrong.

The page does not send subtitle text to a server or store it in browser storage. The downloadable issue report contains locations and flags, not subtitle dialogue. Check the [existing service page](https://mandarin-srt-timing-desk-2026.transparenttoffee32.chatgpt.site/) to request a scoped review against your own short video. Do not email confidential media before agreeing on a secure transfer.

Chinese service and trial scope: [中文说明](https://jackjordan.github.io/srt-structure-checker/zh.html). The trial price is an inquiry reference, subject to an agreed scope; the checker itself remains free.

## Original sample

The [fictional game dialogue sample](samples/game-localization/) includes an English source SRT and a Simplified Chinese target SRT. Both are original demonstration text. Their timestamps have no source audio or video, so this sample does not show audio synchronization, a real game localization project, or paid client work.

## Local test

```sh
node --test checker.test.cjs
```

The checker does not transcribe, translate, listen to audio, or guarantee delivery compliance. The source is published for inspection; no license granting reuse or redistribution is included.
