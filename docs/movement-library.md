# Compasso movement library

Each [lesson](https://zoukdance.vercel.app/?library=basic) links to the relevant footage. Pick a figure, pause with **Footwork**, **Hips** or **Hands**, then switch views to study the same instant. **Lesson link** reopens that figure. The models run locally. The instructor links open separately.

## Compare four views

Open the [four-view foundation loop](https://zoukdance.vercel.app/?flow=123&view=quad). For a lead, start with **Back**. Follow the mint dancer's first step, then watch the same instant from the side to check the distance between partners. **Study transition** lets you scrub all four views on one clock. Across all 20 lessons and 22 routes you can also choose **Four views** in the camera menu, open the movement library and pause on a detail.

### Instructor examples and capture limits

Gui Prada released two public examples from the [Embrace Zouk glossary](https://www.embracezoukonline.com/courses/glossary-fundamentals). Use them as short demonstrations.

- [Passo básico into Viradinha](https://www.youtube.com/watch?v=9pXfvmGySn8&t=6s) shows both dancers opening toward the same direction. Compare the shoulder line in the bottom two panels with the steps in the top two.
- [Lateral into Soltinho](https://www.youtube.com/watch?v=vlCjE6rvCP4&t=4s) shows the partners changing places. Pick one panel and keep following the same dancer through the crossing.

Around 6.35 seconds in the first example and 4.85 seconds in the second, the wall art, bench and curved counter appear in the same arrangement in every panel. The dancers change orientation relative to that fixed background. This strongly suggests separate repetitions filmed from one viewpoint. A shared edit can align the rhythm without supplying different camera positions on the same physical movement. Those panels contributed no 3D observations to the built-in lessons. The other glossary entries were not verified.

The [capture guide](../tools/mocap/multiview.md) describes the four-camera template and independent timing check. Numerical tests cover all lesson variants, a mistimed camera, weak camera geometry and footage with ambiguous timing. They test the software only.

## Watch one step from three angles

[Play the slow loop](https://zoukdance.vercel.app/?flow=123&view=trio) or [use full speed](https://zoukdance.vercel.app/?flow=123&pace=1&view=trio). The large diagonal view shows the relationship between the dancers. Look to the side view for distance and the front view for weight changes. All three render the same pose at the same time. Choose **Three views** in the movement library to stop at a teaching moment in any of the 22 variations. You can then change angles without advancing the step.

The new timing cues come from five separate demonstrations. We aligned each observation with the lesson's steps. These clips cannot establish 3D positions by triangulation.

| Lesson | What to watch | Evidence used |
| --- | --- | --- |
| [Básico](https://zoukdance.vercel.app/?library=basic&view=trio) | See how the torso moves over the hips and the gap changes on the return. | 80 lead torso observations in [Tiago's profile demonstration](https://www.youtube.com/watch?v=V15sPwJbNOU&t=582s) and 16 manually marked waist separations in [the Council demonstration](https://www.youtube.com/watch?v=wzmGQByK74M&t=4s). |
| [Viradinha](https://zoukdance.vercel.app/?library=vir&view=trio) | Watch the lead's shoulder line early in the turn and the height of the connected hands. | 89 shoulder observations in [Tiago's demonstration](https://www.youtube.com/watch?v=dUU53J3KgQc&t=195s) and 15 manually marked hand heights relative to the shoulder in [the Council demonstration](https://www.youtube.com/watch?v=5w-7yQX5P1c&t=4s). |
| [Lateral](https://zoukdance.vercel.app/?library=lat&view=trio) | Follow the change in distance as the partners cross the lane. | 23 frames with both torsos visible during the second half of [Salka and Charlie's demonstration](https://www.youtube.com/watch?v=9IlAwJ0Wn58&t=609s). |

All 20 lessons share the updated knee and arm motion, timing interpolation and option to try a calibrated take locally. The sample counts describe the additional observations for the three foundations only. The other figures still use their own lesson paths and available evidence.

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

The library uses 995 sampled frames from 17 existing single-camera instructor studies across 20 lessons. Lessons 5 and 17 each have two variants. Five variants use a single-camera study, ten have partial coverage and seven combine related movements. Where only one track is available, the second dancer adapts its timing. The shared side-step timing has more influence during sideways travel and less during pivots. Grounded drills preserve their foot placement.

The lesson defines the foot contacts. Video observations adjust the path between them, pelvis movement over the feet, and wrist carriage. The model solves hand targets and elbows for the selected hold. The contact ring marks a modeled connection. Pressure, weight on the floor and accurate distance between bodies cannot be measured from these images. Lessons 8, 11, 12 and 18 intentionally allow unconnected practice. Bônus includes a release.

**No complete lesson has a calibrated multi-camera take in this release.** These are teaching models. For a full reconstruction, the [offline import guide](../tools/mocap/multiview.md) covers camera calibration, time alignment, role assignment, triangulation, independent checks and review. The test fixture cannot be released as reviewed footage.

## Camera evidence

We fitted the relative orientation of the Warsaw cameras on torso observations from the parallel passage and checked limbs held out of that fit. Median arm and leg projection discrepancies were 0.158 and 0.192 torso heights. The 90th percentile leg discrepancy exceeded the unrotated baseline. The result still failed when shifting the matched clocks by up to 80 ms in either direction. The [diagnostic output](warsaw-camera-check.json) records why we excluded this depth estimate. Those checks use a different set of joints and gates from the timing study above.

[Embrace Zouk](https://www.embracezoukonline.com/courses/glossary-fundamentals) lists 13 fundamentals with four views. [DanceLib](https://www.dancelib.com/fordancers) also offers four angles. The public descriptions do not establish a shared timebase or provide measured calibration. [Navarro’s study](https://www.peb.ufrj.br/images/Tese0353_2021_11_30.pdf#page=36) describes professional optical motion capture, but I found no downloadable trial files with the thesis.

For your own calibrated recordings, load the session and accompanying files in the movement library. The player computes both dancers' joint paths, including the supporting side and the free shoe’s sideways curve. It labels the preview and keeps the built-in version for gaps. It never treats a local preview as an instructor-reviewed release.

## Model checks

The [per-lesson audit](movement-audit.csv) covers the source revision in [the release manifest](../release.json). Each row identifies one variant and one character pairing. Use the library for the complete set of source links. The CSV gives the first source for convenience.

- We sampled 27,640 paired poses including returns at 88 BPM, at 42 samples per beat. We checked all four shoes for triangle intersections at each sample and found zero. The supporting foot stayed on the modeled floor. Rounding in the CSV is to 0.0001 mm for anchor drift and diagram agreement.
- We checked 18,620 fully engaged palm pairs during the figures. None lost its contact marker. Maximum deviation from the model’s 42 mm palm spacing was 2.15 mm rounded upward. Transfers, shoulder contacts and intentional releases are excluded from that metric.
- Hip path is total pelvis travel during the figure. Hip roll range is maximum minus minimum over that same time. Both are animation measurements. Neither is a target for a student.
- Engine tests also sample 44 and 116 BPM, both roles, transitions, and the interval on either side of the loop boundary. No finite sample grid can rule out every between-frame collision.

Run the standalone checks from the repository root with Node 22.18 or newer. The browser checks use Playwright and Chromium.

```sh
node tools/verify.mjs
node --test tests/release.test.mjs tests/view-study.test.mjs tests/dance-multiview.test.ts tests/dance-four-apply.test.ts
node tests/dance-multiview-video.mjs
node tests/four-views.cjs
node tests/three-views.cjs
node tests/movement-library.cjs
node tests/capture.cjs
```

The view tests rebuild the timing curves from the paired observations. They reject duplicates, obscured joints and mismatched clocks. They compare playback with the added observations enabled and disabled for both roles on every variant. A separate synthetic test checks metric reconstruction against known joint positions. The synthetic test measures the import algorithm only.
