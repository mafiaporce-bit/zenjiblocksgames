# Zenji Blocks Games · QA report

Tested on 25 December 2026 in Chromium with Playwright. The browser ran the game and exercised its rendered controls. No live site was used.

## Results

| Test | Result | What was checked |
|---|---|---|
| Collection | Pass | 100 entries in order, 1 through 100, no duplicates. Each gallery item opened the correct number in Free Play. |
| Character geometry | Pass | 297 selectable arrangements and 15,146 square positions. Each had the expected count, distinct positions, square proportions and an unobstructed center hit target at 1280 × 800 with motion reduced. One has one layout, two has two, and 3–100 have three. |
| Map | Pass | All 100 positions and block counts, horizontal touch swipe, mouse drag, arrows, opening 1, 36, 37, 38, 39 and 100 from the map. |
| Offline search | Pass | Each number submitted in the portable file produced its own numeral, block count and indexed spoken clip. Input also accepts ٣٧. |
| Free Play | Pass | Wave, jump, replay, rearranging with the running count intact, individual touch taps on all 37 squares, duplicate taps, the next-square control, and previous and next numbers. |
| Navigation and settings | Pass | All five main tabs, all four worlds, parent settings, volume, mute, voice, effects, calm mode, reduced motion, entering and leaving full screen. Favorites and preferences survived a reload. |
| Six learning games | Pass | 600 component rounds at 100 targets in each game, with 8,941 assertions. Both math operators were tested. The isolated suite uses test doubles for the host navigation and sound. |
| Integrated activities | Pass | Offline tests at 1, 37 and 100 in each learning game. Included genuine browser touch emulation, guided tracing, drag and tap ordering, wrong answers and recovery, repeat, next and both math operators. |
| Offline PWA | Pass | The service worker activated and cached 20 entries in a Chromium test origin. Tests disabled the network and blocked the local file provider, reloaded the game, checked the four scenes, then exercised the game. Manifest dimensions and all three PNG icon sizes were checked. |
| Standalone HTML | Pass | Launched the file offline. The embedded audio included numbers, plus and minus. The shell and controls were checked in ten viewport sizes. |

The ten browser sizes were 1280 × 800, 844 × 390, 568 × 320, 390 × 844, 768 × 1024, 320 × 568, 1024 × 768, 1920 × 1080, 800 × 1280 and 915 × 412. The activity-only layout suite also checked eleven pane sizes. The position test checked square centers. The recording test checked Web Audio playback calls and clip boundaries. Neither test measures the experience of a real finger or loudspeaker.

## Fixes verified during testing

- Constrained the Free Play character so its feet and bottom row stay above the navigation bar.
- Removed a transition that could move an ordering tile during a second grab.
- Made touch release work on activity header controls and ordering tiles even when a browser suppresses the next click after a swipe.

## Still unverified

Physical Android tablet and phone installation, home-screen launch, rotation lock, speaker volume and sound quality on Zenji’s device, long sessions on lower-powered devices, browser storage eviction, and non-Chromium browsers. No Netlify or other public deployment was performed. The standalone HTML runs directly, while installation requires a secure browser origin. Parent settings and favorites depend on storage permissions.

See the main README for the test commands. The project includes all reproducible test files used for these checks.
