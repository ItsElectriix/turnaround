# Turnaround

An airline fleet manager for Android. Buy planes, open routes and build up your terminals at 635 real airports, each drawn with its real runways.

[Download the latest APK](https://github.com/ItsElectriix/turnaround/raw/main/Turnaround.apk)

Needs Android 7 or newer, with an up-to-date Android System WebView.

## How updates work

The app reads `version.json` each time it opens.

- `game`: number of the newest game file. The app fetches `game-N.html`, checks `game-N.sig` against its own signing key, and swaps it in. Airlines are kept.
- `loud`: the last game number that gets an "Update needed" message. A higher `game` than this is a quiet fix, which downloads in the background and starts next time.
- `code`: version code of the newest `Turnaround.apk`. This only goes up when the app itself changes, and then the APK has to be installed over the old one.

Changing `release.json` makes a new entry on the Releases tab. Small updates and quiet fixes leave it alone.

## Making an update

1. Change the game in `game/`. `sim.js` is the airline simulation, `map.js` the world map, `field.js` the airports, `ui.js` the screens, `home.js` the saves and home page.
2. In `version.json`, raise `game` by one and set `name` and `notes`. Raise `loud` to match, unless it's a quiet fix.
3. Run `python3 build.py game`, or `python3 build.py apk` with `code` raised if anything in `app/` changed.
4. For a full release, update `release.json` as well.

The signing key is private and must never be added to this repo.

## Credits

Airports and runways come from [OurAirports](https://ourairports.com/data/) (public domain). The world map is [Natural Earth](https://www.naturalearthdata.com/) (public domain) through world-atlas. The font is Barlow (SIL Open Font License). Airport sizes are rough estimates, and prices, demand and rival airlines are made up.
