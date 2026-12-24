# EVO Core changes (English)

The website shows the newest sections of this file. Add a "## <version>" section with every version bump,
next to the Polish one in docs/releases/CHANGELOG.md.

## 0.9.664
- EVO Paddock is now **EVO Core** – The Core of Your EVO Experience. The file is now EvoCore.exe; older versions update themselves and keep all settings and data.
- Theme: after changing the accent colour (e.g. to green) the background glow, selected tabs and button highlights follow it too – they used to stay red.
- The Tracks tab under Content is translated.
- Report bugs, give feedback and suggest features right from the app (💬 in the top bar): EVO Core opens a filled-in GitHub issue with the version, Windows and the end of its logs.
- Unexpected app errors are saved to `%AppData%\EvoPaddock\errors.log` and can be reported straight away.
- Showroom: the 3D preview shows what the configuration really saves – interior colours and materials (leather, alcantara, stitching, LEDs), carbon and body-coloured trim, linked the way the game links them.
- Showroom: Interior tab – pick the interior of any factory configuration (seats, upholstery, steering wheel) and paint every interior part the game lets you change.
- Showroom: a saved variant gets its own picture from the 3D preview, shown in the variant list, Drive and Free Roam instead of the factory livery.
- Ready for Assetto Corsa EVO 0.10.2: after every game update EVO Core refreshes car and track previews, registers track mods again and checks compatibility with the new version.
- New: Settings → Backups → “Compatibility with the game version” (game file schemas, quick start arguments, code the in-game add-on uses, content.kspkg) with a report.
- Quick start: when a newer game writes session fields EVO Core doesn't know yet, the session is saved without losing them.
- The website and releases moved to an EVO Core address: https://meassdev.github.io/evo-core-releases/. Older versions keep updating themselves.

## 0.9.663
- New EVO Paddock website with a live replica of the launcher and the in-game apps.
- The replica on the website uses the real car and track previews, all 77 cars, 19 tracks with 38 layouts and the Eifel Free Roam map with its 13 car parks.

## 0.9.662
- Photo mode: “Reset settings” button (colour, effects, framing and camera return to how they were before photo mode).
- Photo mode: colour and effects also work in replays.
- Photo mode: tabs, rows and buttons sized like the game's free camera window.
- Quick launch: Drive and Free Roam remember the last picked car, and the session file is checked before the game starts.

## 0.9.661
- Releases page: app description and a list of changes for every version.
- Translations completed across the whole app.

## 0.9.660
- Lua app settings keep switched-off options after a restart.

## 0.9.659
- Updates from the public releases repository, no token needed. Update log in %AppData%\EvoPaddock\update.log.
- A single standalone exe, no .NET install required.
- Showroom 3D: model and material fixes.
- Photo mode works in replays.

## 0.9.655
- Showroom as a premium configurator (whole car, opening doors, interior).
- Free Roam: start at the car park you pick.

## 0.9.651
- Replays in Free Roam, a Replays tab, photo mode in the game's F7 window.

## 0.9.650
- Showroom with the car's real 3D model, photo mode, more reliable updates.
