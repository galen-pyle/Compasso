# Freestyle camera review

Choose [Freestyle](https://zoukdance.vercel.app/?play=freestyle), set the song and step pace, then check the camera. The lead starts on the left of the mirrored preview by default. Use **Swap lead and follow** if the labels are reversed. Keep some visible space between both pairs of shoes through the count-in. The music plays without a prescribed figure. Choose **Finish** to see each person's timing and likely moves. Select a recognized figure to open the matching lesson.

## How to interpret the report

- **Count strip** follows [slow, quick, quick](https://bathzouk.co.uk/library/fundamentals/concepts/rhythm/). The wide block lasts two short blocks. A check means a hit, a dot a miss and a dash an unrated step. In pairs the lead appears above the follow. Compare your slow, first quick and final & separately after the song.
- **Team points** add 10 when both dancers land on time and within the tighter perfect window of each other. That window is a quarter of the shorter adjacent interval, capped at 100 ms. The report shows the median difference across reliable paired contacts. Individual scores stay separate.
- **Unrated counts** preserve the streak. An isolated glimpse cannot establish a miss. A final quick can also be unclear when the same shoe makes two clear landings around it. The game awards no points for the unseen transfer.

- **Points** come from visible contacts relative to the song grid. A recognized turn cannot generate missing contacts. A torso wave can appear in the report without earning footwork points.
- **Median error** is the middle absolute distance from the target beat. For the separate early or late coaching cue, the direction must be consistent across reliable landings. The cue is withheld below six reliable samples, half the judged steps or 70% camera coverage. The beat grid, frame rate and device latency also influence timing.
- **Move matches** compare changes in shoulder direction, torso alignment, wrist paths, shoe spacing and travel with short reference sequences. A constrained time alignment allows some variation within each phrase. Visibility gaps, low motion and close competing matches can leave a phrase unnamed. Overlaps are resolved per dancer. A combination takes precedence over its individual pieces.
- **Try next** considers both partners' recognized patterns and the practice repertoire. It means the camera could not confidently identify that pattern. It does not prove the couple skipped it.

## What supports the 20 lessons

The reference bank has 27 descriptors derived from 17 measured instructor video windows, including six with two separate tracks. The other 44 descriptors come from projecting both 3D lesson roles for 22 blocks. The app ships normalized numerical references. The source videos and database remain outside the web release.

The numbers below identify saved reference tracks. See the [current teaching order](practice-waves.md) for the numbers displayed in practice.

| Stable IDs | Video evidence and limitations |
| --- | --- |
| 1–3 | [Salka & Charlie](https://www.youtube.com/watch?v=9IlAwJ0Wn58&t=39s) supply the profile basic and a [rear lateral](https://www.youtube.com/watch?v=9IlAwJ0Wn58&t=205s). Both roles are present in [Helen Avelar's Viradinha](https://www.youtube.com/watch?v=UnFbzEYUylc&t=12s). Lesson 3 includes an opening variation. |
| 4–6 | A [Soltinho](https://www.youtube.com/watch?v=d9-GOxYhRxA&t=9s) and [Onda](https://www.youtube.com/watch?v=NsIV_5bS0o8&t=4s) provide single tracks. Básico girando uses projected paths and evidence of shared rotation. |
| 7–9 | A [traveling turn](https://www.youtube.com/watch?v=ZAxPs02UHdc&t=5s) supplies paired preparation. [Ioiô](https://www.youtube.com/watch?v=8NNNV_E5-Lg&t=9s) and [right Bônus](https://www.youtube.com/watch?v=Q1eUo2tJuEA&t=8s) have single tracks. |
| 10–12 | Improvisação looks for the two taught combinations using an opening, a turn and a basic. It cannot grade creativity. [Elástico](https://www.youtube.com/watch?v=WsOm8szGPEU&t=10s) has paired evidence. [Balanço](https://www.youtube.com/watch?v=H0bhmFL_GIc&t=700s) has a single track. |
| 13–15 | Vira-lateral depends on correctly ordered half-phrases. [Giro do condutor](https://www.youtube.com/watch?v=75-2goroF0w&t=14s) has a single turning track. The follow marking time alone is insufficient to identify it. Soltinho circular uses alternating turns and shared arcs. |
| 19, 20 | The [in-place basic](https://www.youtube.com/watch?v=C0xLZgSrgvY&t=8s) anchors lesson 1. The [three turn contacts](https://www.youtube.com/watch?v=iz_gF8h0WsE&t=10s) inform lesson 6. Recognition of the complete simple turn also checks preparation and hand height. |
| 16–18 | [Left Bônus](https://www.youtube.com/watch?v=HizKT5zxnas&t=8s) has a separate study. The [paired Pião study](https://www.youtube.com/watch?v=vBYVQSYL0ZM&t=13s) uses four steps, adapted for the lesson. The diagonal exit relies on observed travel and lesson geometry. |

## Validation limits

The [current independent audit](recognition-audit.md) separates new human examples from projected models and known references. No lesson has enough independent video coverage for a reliable recognition rate. The following figures come from earlier development tests.

On the six paired reference windows, the previous build retained both dancers on 333 of 362 frames. The revised tracker retained both on 355. An offline comparison selected 18 clear horizontal shoe stops followed by a short plateau. The previous detector placed a same-foot event within 100 ms of six stops, the revised detector within 100 ms of 14. Total detected events increased from 30 to 40, and the 18 stops do not label every transfer. These are tuning diagnostics. They measure neither false-positive rate nor true weight-bearing contact.

We replayed known instructor traces, varied which partner was briefly missing, and projected the full lesson set at a different frame rate and camera angle. Checks also cover a blank frame, stillness, silent playback, report links and camera cleanup. No independent dancer-level accuracy percentage is available. A useful field test would hold out whole couples and songs and compare each role against instructor-annotated moves, including unknown figures and unstructured transitions.

In the shared source tree, run `node scripts/dance/mocap/freestyle.mjs --check` and `node --import tsx --test tests/dance-*.test.ts`. The release fork contains the compiled bank and the browser suite.

## Twenty-lesson regression check

Across 22 lesson variants, two roles and five simulated camera settings, the recognizer returned 217 expected lesson IDs, one different ID and two abstentions. These [model projections](projection-check.json) use the same lesson engine as the reference bank. They check software behavior. They cannot measure recognition accuracy on new dancers.
