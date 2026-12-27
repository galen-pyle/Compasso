# Reconstruct a synchronized Zouk take

This offline tool measures the same performance from two to eight calibrated cameras. It never downloads videos or sends frames to a service. A second performance of the same figure, a mirrored copy, a moving camera or a change of angle within one edit does not supply a second synchronized view.

## Estimate angles from two videos

[Open a local preview](https://zoukdance.vercel.app/?library=basic&fit=1). Select the matching lesson and use two fixed, upright cameras pointed at the same couple, approximately 45–100° apart. Avoid zoom, digital stabilization that reframes the image, cropped collages, cuts and mirrored video. Use authorized files from one simultaneous performance.

1. Select the two videos. Find the same initial transfer and the corresponding transfer one loop later in both views. Set start and end. The durations should agree within 1.5%. The preview assumes a steady slow, quick, quick pattern.
2. Choose the lead’s screen side separately for each video at the first clear separation. Press **Estimate motion**. The local model tracks two bodies and leaves unclear frames empty.
3. Review feet, hips and wrists against both videos. The lesson still supplies ground contacts, the grip and any motion the recordings cannot establish. Clear videos releases the previews of the source files. **Restore lesson motion** or a reload removes the motion overrides. No clip is uploaded.

The two-view fit assumes a centered pinhole lens with square pixels and estimates a separate focal length per camera. It fits the relative orientation and translation direction from joint correspondences and uses the network’s segment ratios to constrain the ambiguity between focal length and yaw. Four time intervals are reserved for checking alignment. These checks detect some mismatches, but cannot prove synchronization or recover scale. An anatomically plausible reconstruction can still be wrong. This preview has no metric measurements and cannot enter the publication tool.

For batch previews the browser can also read a session JSON with `mode` set to `pose-pair`. Supply two views, the ordinary timing fields and either local video names with `leadSide` set to `left` or `right`, or paired pose rows with a per-frame `shape` from `bodyShape` in `auto-angles.mjs`. The numerical tests use synthetic poses with deliberately perturbed segment ratios. No provider recordings have been verified for these lessons.

## Try a measured take in the studio

Open the [movement library](https://zoukdance.vercel.app/?library=spotbasic), select the exact lesson variation and expand **Use your own recordings**. Under **Calibrated recordings**, **Get lesson template** downloads a blank session for that figure. Replace the null fields with measured values using the guide below. Retain both boundary markers for each marked interval. Adjacent intervals share one boundary.

Choose **Open recordings** and select the completed JSON together with every named file. For browser use, enter file names without folder paths. You can select one session per figure in the same import. Give files unique names. A malformed session leaves the previous set active. Video processing uses the local pose model and presentation timestamps. If your browser cannot decode a file, export a supported clip with its original timing or use timestamped landmarks.

The player shows the number of frames with both partners and the largest per-camera 95th percentile reprojection error in pixels. A small error measures agreement with the supplied camera geometry. It cannot certify a professional dancer or confirm a particular grip. Keep synthetic examples marked as synthetic. Try the three views and use **Restore lesson motion** or reload to clear all previews. Clips, joint data and local previews stay in this tab. A shared link opens the built-in lesson.

## Check three fixed views

Open [Three views](https://zoukdance.vercel.app/?library=basic&view=trio) and select **Front + side + diagonal** in **Calibrated recordings** before downloading the lesson template. The three 3D panels are virtual cameras. They let you inspect a take and cannot substitute for the three original recordings.

A frontal camera looks back from +Z. Place a second camera to either side and a third at a diagonal. The importer computes each camera's angle from the centre of the couple at every sample. The front, diagonal and side bands extend 18° either side of 0°, 45° and 90° respectively, with left and right treated alike.

For each view, supply optional `fixedChecks` rows in the form `[sessionSeconds, [[u,v], ...]]`. Remeasure every static target from `check` in the same order. Include a sample at or before the start, at least one during the phrase and one at or after the end. The importer rejects a deviation greater than the larger of 2 pixels or 0.25% of the image diagonal. Omitting these checks leaves camera stability unverified. Sparse checks cannot detect a camera moving between samples.

The offline report includes `threeView` counts for pelvis, shoulders, ankles and wrists. A frame counts as `matched` for a body region only when both left and right joints on both dancers have common accepted observations in all three bands. The `fixedChecked` subset requires cameras that also passed the stability checks in each band. Partial coverage can still supply a two-view reconstruction. Always review role identities, ground contact and timing in the original recordings.

## Check front, back, left and right

Open [Four views](https://zoukdance.vercel.app/?library=vir&view=quad) and select **Calibrated recordings → Get lesson template**. This preselects four separate recordings for the selected figure. The cameras should face into the same dance space. Use the same calibration frame for all four. Orientations come from the measured camera positions relative to the dancers. File names have no influence on coverage.

A split-screen video can show the same choreography on the same beats while each panel shows a different repetition. Compare the background and small differences in the grip and steps first. Confirm that all four sources cover a single performance with continuous time. Never assign different camera positions to repeated takes from a stationary camera.

The report counts a region in `fourView` when the same joints on both dancers agree from all four directions at one instant, using the same 18° tolerance and stability rules as the three-view test. A pair looking directly at one another can corroborate a joint reconstructed from other views. That pair alone cannot provide reliable depth.

For four or more cameras the importer also tests each camera clock independently. It estimates moving wrists, hips and ankles from at least three other views, then compares where those joints appear in the held-out view at different time offsets. The search spans up to one second either way or a third of the phrase, whichever is shorter. A substantial improvement for both dancers at a shift of 80 ms or more rejects the take. Recheck the cue times and whether the cameras recorded the same performance.

- A `consistent` result indicates agreement within this search. It cannot establish common capture by itself.
- An `inconclusive` result can arise from low visibility, repetitive motion, little movement, or ambiguous timing. The session is available for local inspection. Include a distinctive non-repeating movement and recheck the camera cues before trying again.
- The local report lists results per camera. The candidate keeps only aggregate timing and coverage. Approval for a take with four or more cameras requires consistent timing plus the usual human review.

## Try it with numerical data

Run from the repository root with Node 22.18 or later. In the shared source checkout, use `scripts/dance/mocap` for `TOOLS`. The standalone release uses `tools/mocap`. Outputs must be new files. Keep them outside the published folder.

```sh
TOOLS=tools/mocap
WORK=$(mktemp -d)
node "$TOOLS/multiview-fixture.mjs" "$WORK/session.json"
node "$TOOLS/multiview.mjs" "$WORK/session.json" "$WORK/take.json"
node "$TOOLS/multiview-apply.mjs" "$WORK/take.json" --preview "$WORK/trial.js"
```

`session.json` is a complete working example. The fixture projects mathematical joints into ideal cameras. It represents no person or lesson performance. It cannot be marked reviewed. Use the fixture to check file format and units only. For real sessions, measure the camera setup, calibration, timestamps and identities again.

## Prepare professional footage

1. Obtain the dancers’ permission for the intended use. Record both partners, including their full shoes and raised hands. Keep the cameras fixed with some separation, preferably from directions about 60–90° apart. Avoid zoom, mirroring and digital stabilization. Use undistorted files with the same crop and resolution as the calibration. A third view helps during wraps.
2. Establish a shared right-handed coordinate system in metres. Y points up, X to the right of the front camera and Z toward that camera. Mark a common origin on the floor. Include a measured vertical pole or grid at multiple positions. For each camera measure at least eight noncoplanar targets distributed over the space and three separate targets for checks. Use the same scene and camera positions throughout.
3. Create a brief visible cue at the beginning and end, such as a light pulse. Record each cue’s actual presentation time separately in each file. For longer takes use more cues. Cropping the time span is fine if the cues remain. Use the same real-time playback rate.
4. Isolate one complete figure. Mark each interval boundary including both endpoints. Check which dancer starts on which foot against the actual lesson. Use the lesson variation that matches the footage.

## Fields in the session file

- `id` is a short public take identifier with letters, digits, hyphens or underscores. `teacher` is the approved public credit. Set `synthetic` to true for a test.
- `figure` is the lesson key. In teaching order, use `spotbasic`, `basic`, `balanco`, `vir`, `lat` or `open`, `simple`, `orbit`, `wave`, `viralat`, `elastic`, `leaderturn`, `alt`, `travel`, `yo`, `bonus`, `bonusleft`, `choice` or `move`, `pairturn`, `piao`, `transition`.
- `phase` contains increasing session seconds, including start and end. Use 13 boundaries for `choice`, `move`, `pairturn` and `transition`. Use seven for the others. `fps` is the sampling rate, 12–60 Hz. Frame interpolation adds no new evidence.
- Each item in `views` has its own `id`, `size` as [width, height] in pixels, and `sync` as [[sessionSeconds, fileSeconds], …] bracketing the phrase. Both clocks advance in seconds. Drift above 1.5% is rejected.
- `calibration` and `check` each use rows [X, Y, Z, u, v]. World coordinates are metres. Pixel coordinates start at the top left. You may supply a 3×4 pinhole `projection` matrix instead of fitting calibration points. It maps [X,Y,Z,1] into homogeneous image coordinates with positive visible depth. Independent checks are required in both cases.

Supply exactly one data source per view. Paths are relative to the session file.

- `video` points to a local browser-decodable recording. Also supply `labels` as [[fileSeconds, [leadX, leadY], [followX, followY]], …]. Mark normalized hip midpoints at the beginning and end and wherever directions change or dancers cross. Extra anchors improve identity assignment. Use a clear view or add a camera when partners obscure each other. Local video needs Playwright and its installed Chromium. This uses the same offline MediaPipe model as Coach and reads no audio.
- `landmarks` points to a JSON file of timestamped rows. Alternatively embed these as `rows`. Each row is {t, lead, follow} where t is in file seconds. Each role is null or an array of 16 points, alternating anatomical left and right for shoulders, elbows, wrists, hips, knees, ankles, heels and toes. A point is null or [x, y, confidence] in [0,1]. Coordinates are fractions of image width and height. Keep physical role identities through crossings. Do not submit the depth or world coordinates estimated by a single camera.

## Inspect and review

Use `multiview.mjs` and `multiview-apply.mjs --preview` as above with your own paths. Keep the original files, session and private take together. The take contains metric joints, source fingerprints, fitted curves and a report. Inspect synchronization and left/right labels against the actual clips. The tool interpolates only between adjacent observations at most 76 ms apart. It rejects weak visibility, inadequate parallax, failed calibration checks, duplicate camera positions and insufficient paired hip coverage. A low pixel error does not prove correct timing or anatomy.

Check `report.coverage` separately for both roles. Wrist distances are a proximity measure. They cannot establish pressure, consent, palm contact or a particular hold. The existing grip solver still controls intentional connections and releases. Missing channels retain their original lesson curves. The preview stores these optional overrides per step so that a reused take cannot change another lesson.

Review the preview in a local test player by substituting the trial catalog for the motion-catalog.js request. Compare every transfer and exit against both source views and inspect uncertain or missing frames. The preview command prints a SHA-256 fingerprint of the exact take. When a reviewer has checked the same performance, role assignments, lesson transfers and visual comparison, save their private record as `review.json`.

```json
{
  "takeSha256": "paste the printed fingerprint here",
  "reviewer": "reviewer name",
  "samePerformance": true,
  "roles": true,
  "transfers": true,
  "visualComparison": true
}
```

```sh
node "$TOOLS/multiview-apply.mjs" take.json review.json candidate.js
```

The optional fourth argument is a previous candidate catalog for adding another figure. The program writes a fresh file and preserves the original. Public metadata includes the credit, take ID, fingerprint, phase times and quality summaries. Source video, reviewer, local paths and joints stay out of the candidate. A review record is a human attestation, not independent proof. Re-run the movement, camera, hand and playback tests before changing the source release.
