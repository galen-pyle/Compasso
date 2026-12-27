# Compasso

Compasso is a standalone Brazilian Zouk studio. The browser runs the lessons, 3D dancers, motion comparisons, music controls and step game. The release runs without a Code Fitness checkout, account, API, database or environment variables.

## Start the 20-lesson path

Open **Lessons → [Study guide](https://zoukdance.vercel.app/guide.html)**. Choose a figure, review instructor classes or try one of four weekly recording exercises. The 20 checkboxes use the studio’s existing repertoire. A choice updates Dance Mix on this browser. Two figures also offer an alternate variation.

The standalone guide source is in `guide/`. The release tool includes it alongside the pinned studio snapshot. Edit the source and run the release process below to update it.

Begin with [Básico no lugar](https://zoukdance.vercel.app/?library=spotbasic), then travel and turn. The [curriculum](docs/practice-waves.md) is in teaching order. Old notes, video tags and deep links stay attached to their original figure.

With two simultaneous videos from different fixed cameras, [try a local 3D estimate](https://zoukdance.vercel.app/?library=basic&fit=1). Mark the same loop in both views. Choose the lead’s initial side in each and select **Estimate motion**. The pose model and camera fit run locally. The preview uses relative distances and clears on reload.

For measured recordings open **Movement library → Use your own recordings → Calibrated recordings**. Choose **Get lesson template** for the exact number of transfers. [Camera setup](tools/mocap/multiview.md) explains the two to eight views, timing and control points. Professional recordings with metric calibration are still missing. Bundled playback uses instructor timing with modeled depth and holds.

## Study a movement

Open [Lateral](https://zoukdance.vercel.app/?library=lat) or [Vira-lateral](https://zoukdance.vercel.app/?library=viralat). In the movement library, choose **Footwork**, **Hips** or **Hands** to pause on a teaching moment. Switch views to keep that instant. The [source and testing notes](docs/movement-library.md) distinguish filmed observations, shared timing and modeled contact.

## Practice the three foundations

[Watch all four directions together](https://zoukdance.vercel.app/?flow=123&view=quad) or [pause Viradinha](https://zoukdance.vercel.app/?library=vir&view=quad) with **Four views**. Follow the mint dancer from behind, then check the step length from the side. See the [recording guide](tools/mocap/multiview.md) for local timing checks on real multi-camera takes.

[Watch the three-angle loop](https://zoukdance.vercel.app/?flow=123&view=trio) to see front, side and diagonal 3D views on one beat. Choose **Three views** in the [movement library](https://zoukdance.vercel.app/?library=vir&view=trio) to pause and inspect a figure. The [source notes](docs/movement-library.md) distinguish video observations from modeled movement.

[Half speed](https://zoukdance.vercel.app/?flow=123) and [full speed](https://zoukdance.vercel.app/?flow=123&pace=1) open a silent partner loop. For spoken cues, choose **Mix moves**, choose a pace and **Coach only**, then select **Practice flow**. The three moves work with an empty repertoire. **Study transition** pauses on the change and gives you a slider. A song ends on its last complete figure.

See [instructor clips and timing notes](docs/flow-sources.md). Run `node tests/flow.cjs` with Playwright available to check both speeds, repeated playback, scrubbing and the coach.

## Try this release

From this folder, run the commands below with Node.js 22 or newer. Open [the studio](http://127.0.0.1:4173/) and stop the server with Control-C. Keep the same address when revisiting so the browser can find your log.

```sh
node tools/verify.mjs
node tools/preview.mjs 4173
```

The preview listens only on this machine. Use the server for the local model files and camera features. Opening the HTML file directly skips the server. For a hosted release, use HTTPS.

## Practice with a partner

In **Practice**, pause a count and pick **Hand view**. The **Hold** control shows the options for that figure. Compare open embrace and two hands in Passo básico, Balanço or Básico girando. Switch to **Footwork only** to mark the same rhythm apart. The [3D hold guide](https://zoukdance.vercel.app/holds.html) shows eight connection examples, with each contact labeled from the lead’s perspective.

Lesson numbers stay attached to your saved progress. The menus and Next button follow the [practice sequence](docs/practice-waves.md), so Balanço now comes after Lateral.

## Play a song

Open **Practice → Step game**. **Steps** keeps the original 24-step drill. The two song games also have shareable links. Opening a link leaves the camera off.

- [Dance Mix](https://zoukdance.vercel.app/?play=mix) draws from up to twelve partner figures. Choose at least two. The coach names the next figure before its first transition step. Rhythm words fade to the slows, then move names only. Three recent input errors can bring the rhythm back. **Cue again** requests the next available entry without interrupting a call. Choose **Geometry** on the 3D view to examine the models’ weight, rotation or axes.
- [Freestyle](https://zoukdance.vercel.app/?play=freestyle) plays the music and scores the timing of visible steps. There is no assigned figure, direction or spoken cue. Finish to see likely patterns and a suggestion for the next round when enough evidence is available.

Choose full or half time, then a song. To use a file from your device, select it in Practice before entering the game. Imported tracks use the current beat estimate. Rounds have an eight-beat count-in and stop at a complete phrase within the first 256 beats.

For two people, get both dancers’ agreement before choosing **Both** and **Check camera**. Check the labels in the mirror and use **Swap lead and follow** if needed. Keep shoulders, hips and shoes in frame. Detection runs locally with no microphone or recording. **Finish**, **Back to setup** and **Exit** release the camera. For solo Dance Mix rounds, taps or keys also work. Match the travel direction at the ring, use Space for a mark and T for a turn.

Follow the six counts across the strip. The wide intervals are slows and each pair of short intervals takes the same time. In Freestyle, two reliable contacts together on the beat earn an extra 10 team points. The review splits hits into slow, quick and & for each partner. See the [historical 18-lesson camera audit](docs/recognition-audit.md) and [practice waves](docs/practice-waves.md).

An on-time contact earns 100 points, a close one earns 65, and each run of six hits adds 50 per dancer. The two-person streak counts shared hits. A camera blind spot earns no points and is left out of the hit rate. Dance Mix also checks the stepping foot and direction when the camera has a clear reading.

Freestyle checks all 20 lessons and the alternate blocks in lessons 5 and 17. Select a likely move in the report to practice it. Each dancer gets a separate timing estimate, visibility percentage and score. Suggestions need at least 12 reliable contacts, enough coverage for each dancer and a recognizable phrase. The coach considers your checked repertoire when suggesting more advanced moves.

Move names are estimates. Similar exits, small steps, crossed paths and hidden shoes make them harder to distinguish. The model combines video measurements and projected lesson geometry. See [what the camera can recognize and how it was tested](docs/freestyle.md).

## Two release schedules

| | Code Fitness | Compasso |
| --- | --- | --- |
| Audience | Owner and early testing | Friends using the stable release |
| Entry | [Dance](https://code-fitness-app.vercel.app/dance) | Root of its own domain |
| Code | Author shared studio features in `public/dance` | Release selected, tested commits into `public` |
| Deployment | Existing Code Fitness project and workflow | Separate Vercel project with its own release history |
| Data | Existing browser and profile settings | Separate browser storage, no login |

Code Fitness remains a live website. Treat its Dance page as a place to try changes. Use a branch preview for work that should stay off the live site. A Code Fitness update does not change the standalone release.

This is a release fork. Only a small adapter, branding, release checks and a generated snapshot live here. Keeping shared features in one place avoids maintaining two diverging copies of the dance engine. If both products eventually need daily independent changes, extract that engine into a versioned package. Each host can then choose which version to use.

## Sharing and practice history

- Friends begin with an empty log. To carry a log over from Code Fitness, choose **Progress → Log → Save a copy** there. In Compasso choose **Progress → Log → Load saved notes**. Back up an existing log first.
- The import combines notes, checked lessons, drills and practice rounds. It keeps the higher lesson level. Device calibration, preferences, game scores, media and login information stay separate. For multiple people on one device, use separate browser profiles.
- Camera processing runs in the browser. The studio requests camera access when a camera tool is used. The app does not send practice recordings or logs to a server. A manually saved JSON file can include personal notes. Keep it private.
- The standalone library includes the three original study instrumentals, lesson sounds, spoken cues and local audio import. The four third-party tracks and embedded video player are excluded. Lesson sources still open as external links when selected. Review the rights and permissions for published assets and character likenesses before broader distribution.
- Search indexing is discouraged. Anyone who has an unprotected public URL can open it. Use access controls if the group must be private.

## Test a snapshot

The first two checks only require Node. The browser suite uses Playwright, which can be installed in a separate directory outside this project if desired.

```sh
node tools/verify.mjs
node --test tests/release.test.mjs
npm install --no-save --no-package-lock playwright@1.63.0
npx playwright install chromium
node tests/browser.cjs
node tests/guide.cjs
node tests/guide-log.cjs
node tests/dance-play.cjs
node tests/freestyle.cjs
```

The game suite uses a synthetic video stream and deterministic moving landmarks for one or two dancers. A separate case runs the real pose model on a blank frame. With the shared source available, the Freestyle suite also replays the paired Viradinha measurements with networking disabled. It prints an explicit skip if the local database is unavailable. Human recognition accuracy still needs field testing.

The browser suite blocks external requests. It checks the 3D view, lessons, music selection and transport, solo and partner mixes, game setup, theme persistence, log transfer, older log formats and model startup on a blank frame. It opens no real camera. On a preview, also try the camera on a phone, check playback by ear, and verify that a fresh device has an empty log.

## Prepare the next release

The initial source is Code Fitness commit `6060418c7fa176cca763b70a6752e3f109c56d3f`. The current source and per-file hashes are in `release.json`. Changes in an uncommitted Code Fitness working tree are ignored.

1. Test the chosen Code Fitness version. In this repository start a release branch and set the two variables below, using the full hash of that tested commit.
2. Generate the release, check exact reproduction, then run the tests above.

```sh
SOURCE=/path/to/Code-Fitness-App
REVISION=full_40_character_commit_hash
node tools/fork.mjs "$SOURCE" "$REVISION"
node tools/fork.mjs "$SOURCE" "$REVISION" --check
git status --short
```

3. Review the changes and commit the snapshot together with its manifest and any adapter changes. Review a preview before merging into the Compasso production branch.
4. If the source layout changes, the adapter stops at unmatched code. Update `tools/edition.mjs`, `tools/fork.mjs` or `branding/` as appropriate. Make shared lesson and engine edits in Code Fitness. Direct edits to `public/` cause verification to fail.

## First Vercel setup

1. Use a new private repository for this folder and a separate Vercel project named `compasso` if available. Keep Code Fitness linked to its existing project. Do not copy its `.vercel` directory, secrets or domains.
2. Select the repository root and the **Other** preset. The [project configuration](https://vercel.com/docs/project-configuration/vercel-json) skips dependency installation, runs `node tools/verify.mjs`, and serves `public/`. Include the root configuration, release manifest and verification script. The build has no access dependency on Code Fitness.
3. Choose the audience and deployment protection before distributing a link. Use a preview or staged deployment for smoke tests. Check that the root opens Practice, the manifest and the model files load, and `/release.json` and `/api/auth/session` are unavailable.
4. Keep `main` for approved releases. Once connected, merging into the configured production branch can publish immediately. For manual timing, use a [staged release and promotion](https://vercel.com/docs/deployments/promoting-a-deployment). Record the approved Compasso commit, source commit and production URL.

For a rollback, restore the previously verified deployment in the Compasso project and reconcile its production branch before the next release. No Code Fitness deployment is needed. A rollback changes the site files. It does not restore a user's local log.

## Studying movement

Use the Geometry camera for weight, rotation, turn-axis and Bônus path studies. In a partner mix, open Study transition to inspect the release and rejoin. See the [practice guide and sprint plan](docs/practice-waves.md) and [linked technique references](docs/movement-references.md).

Use **Rhythm drill** in lessons 2, 4 and 5 to compare six paired landings, change the starting foot and practice as the coach fades. Shared links with `?rhythm=1`, `?rhythm=2` and `?rhythm=3` open paused.

Run `node tests/foundation.cjs`, `node tests/geometry.cjs` and `node tests/pathways.cjs` alongside the existing browser suite. These use a local preview by default. To verify a public release, set `COMPASSO_URL` to the site origin without a trailing slash. Set `COMPASSO_SHOTS` to an existing directory for screenshots.
