# Cindy Timer v44.2

## Install or update

1. On v37, choose Settings → Save full backup. Store the JSON privately. It can contain photos, chat and fitness data.
2. Keep the existing site origin, URL path and browser profile. Upload the contents of this folder to the same site, including the pose directory, JavaScript modules, CSS, manifest, service worker, icons and license files. The optional backup-server.mjs belongs on a private backend and can be omitted from static hosting.
3. Serve over HTTPS. Use the JavaScript MIME type for .js and application/wasm for .wasm. For a desktop smoke test run python -m http.server 8000 and visit http://localhost:8000. Opening index.html directly does not support modules and service workers.
4. Reopen online after deployment. Look for v44.2 under the title and check Diary and Progress before deleting your backup. If the old shell persists, close the app and browser tabs for the site and reopen. Do not clear site storage.
5. Save your Gemini key once for automatic use online on the same site and browser. It is stored in localStorage and excluded from backups. Use Forget key to remove it. Avoid sharing your key. Use only trusted backups you created. A restore overwrites matching categories, leaving other categories alone. Local storage and IndexedDB cannot guarantee one atomic transaction across a browser crash.

## Controls

- Today → Check in records sleep, steps, energy and soreness. Settings → Training profile handles preferences. Time and movement filters apply to suggested workouts. Review each exercise, especially if you choose a separate routine. Save a fresh check-in to clear today's easier-plan override.
- The player saves a local checkpoint every five active seconds and on exit. One unfinished session can be resumed paused. Starting another session can replace this checkpoint. As in v37, the latest workout for each routine on a day replaces that routine's previous record.
- Cindy → Push-ups → Push-up style offers standard, incline and knee instructions. Guided workouts allow exercise swaps. The local stylized 3D guide illustrates standard pull/chin-ups, push-ups, squats, planks and lunges. It is schematic, without detailed grips or equipment. Other exercises use cues or external media. Original v37 videos and fallbacks are the default. Tap 3D model for an optional demonstration. Review third-party rights before public redistribution.
- Cam AI downloads its local MediaPipe files from your site on first use. Use a side view with the whole body visible and start the timer. The estimate uses visible joint angles. It does not verify chin clearance, load or safe technique. For plank it displays alignment. Camera counts do not change the manual log. Unsupported moves need manual entry. Test your device in good light. Video frames are processed in the browser. Gemini chat and photos submitted to Coach are separate online features.
- Diary → Food library for serving multipliers and custom nutrition per serving. Repeat yesterday copies selected portions after review. Coach asks for review of Gemini estimates. Quick-add and offline typed foods can log immediately with Undo.
- Progress → Week or Month shows rolling 7 or 30 days. Tap bars for diary entries. Add two photos for the comparison slider. Photos migrate to IndexedDB where available. Export regularly. Browser data can be cleared by the OS.

## Optional single-user backup

Upload and restore are manual snapshots, with no automatic merge or conflict resolution. Anyone holding the token can read or overwrite the whole snapshot. Use a private HTTPS host under your control. On a private Node.js server set CINDY_TOKEN to a high-entropy random secret of at least 32 characters and BACKUP_PATH to an absolute writable file outside every web root, in a private directory. Run node backup-server.mjs and proxy the application's api/cindy route to http://127.0.0.1:8787/api/cindy. Preserve Authorization and allow PUT and GET up to 50 MB. Use encrypted server storage and independent backups. The server writes unencrypted JSON. Never commit the token or data. On both devices use Settings → Private device backup. Static hosting alone supports file export/import.

## Dependencies

- Three.js, MIT, see THREE-LICENSE.txt.
- Anatomy paths adapted from react-native-body-highlighter 3.1.4 by Hicham ELABBASSI, MIT, see BODY-LICENSE.txt.
- MediaPipe Pose 0.5.1675469404 by Google, Apache 2.0, see POSE-LICENSE.txt. Full landmark model bundled.
- Existing remote resources include ExerciseGymGifsDB, Free Exercise DB and MoveKit evaluation previews. Internet access is required for uncached remote media and Gemini.

## v44.2 offline foods

Open the site online once after installing v44.2. In Diary, choose Food library, select the meal, search and tap one or more entries, then Review. Enter fractional servings or select grams for new dishes. Check the total and tap Log meal. Search supports English names, Romanised Telugu, and selected Telugu-script aliases. Offline Coach also accepts simple comma-separated meals such as "Lunch 200g rice, gongura pappu, gutti vankaya". Use Diary for ambiguous matches.

The 595 new entries use approximate recipe profiles shared across similar preparations. Calories are calculated from estimated grams of protein, carbohydrate and fat using 4, 4 and 9 kcal/g. These are illustrative values, not individual laboratory measurements or an official nutrition dataset. Weights refer to cooked edible portions. Serving sizes, oil, coconut, nuts and restaurant preparation vary. Use Homemade dish for a known recipe. Do not log a thali and all of its components twice. For general cooked-food serving comparisons see ICMR-NIN Dietary Guidelines for Indians, Annexure 8, https://www.nin.res.in/downloads/DietaryGuidelinesforNINwebsite.pdf#page=117
