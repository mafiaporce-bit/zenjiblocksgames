# Learning activity checks

Run these from the project root in Python 3.10+ with Playwright.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 qa/components/check.py
```

To use an existing Chromium executable instead, set the environment variable `CHROMIUM_PATH` to its absolute path before running the last command.

The harness loads the real activity module, character renderer, activity stylesheet, Nunito font and desert artwork in an isolated Chromium page. The parent navigation, sound and settings interfaces use test doubles. The script requires no running server.

- The round matrix uses DOM clicks and synthetic pointer paths at every target from 1 through 100 in each of the six learning modes. It covers right and wrong choices, both math operators, block regrouping and undo, repeated counting, trace coverage, replay and the next target.
- Layout checks inspect element bounds and button hit targets at 11 activity pane sizes, three target numbers, and all six modes.
- Touch checks use Playwright taps, a mouse drag and an emulated touch gesture following the numeral 37.

The script exits with a nonzero status if a check fails. Whole-app navigation, service worker, sound and real device tests are outside its scope.
