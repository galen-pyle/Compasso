# Compasso movement library

Each [lesson](https://zoukdance.vercel.app/?library=basic) links to the relevant footage. Pick a figure, pause with **Footwork**, **Hips** or **Hands**, then switch views to study the same instant. **Lesson link** reopens that figure. The models run locally. The instructor links open separately.

## Three comparisons worth trying

- [Viradinha](https://zoukdance.vercel.app/?library=vir) · Watch the hips, then the shoulder line. Look for the hand connection as the partners turn side by side.
- [Lateral](https://zoukdance.vercel.app/?library=lat) · Follow the free shoe as it opens and collects. Check how the pelvis travels relative to the supporting leg.
- [Vira-lateral](https://zoukdance.vercel.app/?library=viralat) · Choose Hands. Trace the transfer from the joined hand to the shoulder blade. Scrub through the change, then switch to Footwork.

## Which observations were checked?

Two independent cameras recorded William Teixeira and Paloma Alves at Warsaw Zouk Festival 2022. Each row links to the same passage with a short lead-in.

| Passage | Lihi Dinai | moffy.digital | Use in Compasso |
| --- | --- | --- | --- |
| Parallel travel | [1:32](https://www.youtube.com/watch?v=75p-VtkLgyg&t=92s) | [1:29](https://www.youtube.com/watch?v=rATfcVprcQs&t=89s) | 49 matched instants with sufficient evidence for both dancers. Each role has its own hip and upper-body timing in a full Viradinha. |
| Inside wrists lift | [1:33](https://www.youtube.com/watch?v=75p-VtkLgyg&t=93s) | [1:30](https://www.youtube.com/watch?v=rATfcVprcQs&t=90s) | Two observations per angle bracket a rise of about 0.23 seconds in this passage. The shape informs the turn preparation. |
| Opening and collection | [2:00](https://www.youtube.com/watch?v=75p-VtkLgyg&t=120s) | [1:57](https://www.youtube.com/watch?v=rATfcVprcQs&t=117s) | Nine matched lead observations inform lateral timing, pelvis travel and arm carriage. The follow was obscured during the crossing. |

The cameras moved and lacked a common clock. We aligned short intervals independently. The estimated offset was 2.89 s for the parallel passage and 2.82 s for the later step. Within the latter passage the two views agreed on changes in ankle separation (r = 0.950), pelvis relative to the ankle midpoint (0.889) and wrist span (0.825 on seven usable pairs). These correlations describe a brief movement in the image plane. They cannot estimate lesson accuracy or errors in depth.

The library uses 995 sampled frames from 17 existing single-camera instructor studies across the 18 lessons. Lessons 3 and 10 each have two variants. Four variants use a single-camera study, ten have partial coverage and six combine related movements. Where only one track is available, the second dancer adapts its timing. The shared side-step timing has more influence during sideways travel and less during pivots. Grounded drills preserve their foot placement.

The lesson defines the foot contacts. Video observations adjust the path between them, pelvis movement over the feet, and wrist carriage. The model solves hand targets and elbows for the selected hold. The contact ring marks a modeled connection. Pressure, weight on the floor and accurate distance between bodies cannot be measured from these images. Lessons 4, 5, 14 and 15 intentionally allow unconnected practice. Bônus includes a release.

**No complete lesson has a calibrated multi-camera take in this release.** These are teaching models. For a full reconstruction, the [offline import guide](../tools/mocap/multiview.md) covers camera calibration, time alignment, role assignment, triangulation, independent checks and review. The test fixture cannot be released as reviewed footage.

## Model checks

The [per-lesson audit](movement-audit.csv) covers the source revision in [the release manifest](../release.json). Each row identifies one variant and one character pairing. Use the library for the complete set of source links. The CSV gives the first source for convenience.

- We sampled 26,288 paired poses including returns at 88 BPM, at 42 samples per beat. We checked all four shoes for triangle intersections at each sample and found zero. The supporting foot stayed on the modeled floor. Rounding in the CSV is to 0.0001 mm for anchor drift and diagram agreement.
- We checked 17,008 fully engaged palm pairs during the figures. None lost its contact marker. Maximum deviation from the model’s 42 mm palm spacing was 2.15 mm rounded upward. Transfers, shoulder contacts and intentional releases are excluded from that metric.
- Hip path is total pelvis travel during the figure. Hip roll range is maximum minus minimum over that same time. Both are animation measurements. Neither is a target for a student.
- Engine tests also sample 44 and 116 BPM, both roles, transitions, and the interval on either side of the loop boundary. No finite sample grid can rule out every between-frame collision.

Run the standalone checks from the repository root with Node 22.18 or newer. The last two commands use Playwright and Chromium.

```sh
node tools/verify.mjs
node --test tests/release.test.mjs tests/view-study.test.mjs tests/dance-multiview.test.ts
node tests/dance-multiview-video.mjs
node tests/movement-library.cjs
```

The view tests rebuild the timing curves from the paired observations. They reject duplicates, obscured joints and mismatched clocks. They compare playback with the added observations enabled and disabled for both roles on every variant. A separate synthetic test checks metric reconstruction against known joint positions. The synthetic test measures the import algorithm only.
