# ZENJI BLOCKS GAMES

An offline counting playground made for Zenji. The opening view puts 37 in the center of the UAE desert. Every number is available right away.

## Play

- Open the standalone HTML in a browser. All four backgrounds, numbers, controls and recordings are in the file.
- Drag or swipe the path, use the blue arrows, or choose **Numbers**. The row buttons jump to each group of ten.
- Enter any number from 1 to 100 in the magnifying-glass field. Tap its blue arrow or press Enter. It accepts both 37 and ٣٧. During a learning game, the new number stays in that game.
- Tap any character to open **Free Play**. Tap its squares in any order to hear them counted. The plus button helps reach small squares. Tapping a counted square repeats its count. Replay starts fresh. The heart adds or removes a favorite. Shape changes the layout while keeping counted squares. One square has only one possible shape.
- Choose **Games** for finding, building, tracing, counting, ordering or arithmetic. Use **Again** to repeat and **Next** when ready. Tracing accepts either stroke direction. Number Order accepts taps in order or dragging to the right position.
- Select a world from the top at any time. The speaker mutes all audio. The gear opens parent settings for calm mode, reduced motion, voice, effects, volume and full screen. Calm mode stops animation, softens color and voice, and silences effects.

The game stores only preferences and favorite numbers on the current device. It has no account system, analytics, ads or in-app purchases. Local browser files and private windows may have limited storage. The initial character is always 37.

## Run the installable version locally

From the extracted project directory, run the following and open [localhost](http://localhost:8080).

```sh
python3 -m http.server 8080 --directory zenji --bind 127.0.0.1
```

The regular game needs no package installation or build. The service worker caches the full game after its first successful install. A full browser on localhost or HTTPS is required for the installable version. The portable HTML works offline by itself and does not register a service worker. An embedded preview may limit sound or full screen.

## Netlify project

The publish folder is **zenji**. The root Netlify configuration sets that folder and the service-worker headers. No deployment has been made. Once the owner approves hosting, the static folder can be served from a secure origin. On an Android tablet, open that origin in Chrome and choose Install app or Add to Home screen. Reopen it from its home-screen icon. Open once online and allow the cache to finish before testing airplane mode. The manifest requests landscape and full-screen launch. Browser and device support can vary.

## Source map

| File | Purpose |
|---|---|
| zenji/index.html and style.css | Responsive shell, illustrated worlds and controls |
| zenji/blocks.js | Shared coordinate generator, facial expressions, limbs and square artwork |
| zenji/game.js | Map, gallery, Free Play, search, favorites and local settings |
| zenji/activities.js and activities.css | Six learning activities |
| zenji/icons.js | Original SVG controls |
| zenji/voice.js and audio.js | Local speech offsets and playback, generated tap effects |
| zenji/assets | Background art, launcher art, Nunito font and license, speech |
| zenji/sw.js and manifest.webmanifest | Offline cache and install metadata |
| scripts/standalone.cjs | Creates the portable single-file version |
| qa | Browser and component tests |

The illustrations were made for this game. No screenshots from the reference game are distributed. The numeral recordings include zero for subtraction. Nunito is bundled under the SIL Open Font License in the assets directory.

## Developer checks

Use Node.js 20 or later. Playwright is only a development dependency. No application files are sent to a live host during these tests.

```sh
npm install
npx playwright install chromium
npm run standalone
npm test
npm run test:layouts
npm run test:search
```

The tests can also use a local Chromium executable via the CHROMIUM_PATH environment variable. See the component test README for the optional Python suite. After changing a runtime file, bump the cache version in the service worker. Add any new offline assets to its file list and to the standalone builder as needed.
