# Freestyle recognition audit

**Independent human validation is incomplete.** The three new labeled examples yielded no move names for either role. Treat Freestyle as a timing game with experimental movement suggestions. Don't use the projected results below to estimate how often the app will recognize your steps at home.

## What the camera saw

The baseline was frozen at [c85e578](https://github.com/galen-pyle/Compasso/tree/c85e578d3d097e40f6e189d5a790d25ca800a75e). We ran the bundled two-person pose detector on silent, publicly displayed video excerpts in [Jette’s first movement guide](https://www.jettence.com/blog/names-of-brazilian-zouk-moves-in-portuguese-with-gifs/) and [second guide](https://www.jettence.com/blog/names-of-brazilian-zouk-moves-in-portuguese-with-gifs-part-2/). We compared original video IDs with the Compasso reference bank and excluded the overlapping Balanço video. This checks source separation. It cannot certify that a dancer has never appeared elsewhere. The new examples were kept out of the reference bank.

| Labeled excerpt | Usable paired frames | Lead result | Follow result | Rated counts before → after, both roles |
| --- | ---: | --- | --- | ---: |
| [Pedrinho & Linda · Viradinha](https://www.youtube.com/watch?v=azNSDfTuXxw) | 0 / 65 | No label | No label | 0 → 0 |
| [Tiago & Julinha · Soltinho](https://www.youtube.com/watch?v=lDcSAdVo6z8) | 7 / 77 | No label | No label | 8 → 4 |
| [Rafael & Izabel · Elástico](https://www.youtube.com/watch?v=5Av5oaL0zaA) | 2 / 44 | No label | No label | 3 → 1 |

There were **0 correct, 0 wrong labels and 6 abstentions** in both builds. With no positive predictions, precision is undefined. A usable paired frame means both tracks passed the observer's visibility and identity checks at that instant. That happened on 9 of 186 frames. Overlapping limbs, spectators, cropping and the clip boundaries complicate the task. The lesson labels come from the published examples. We treated each excerpt as four beats for replay. The exact musical phase, contacts and role identity through crossings lack independent annotation. This is a failure to recognize these excerpts, with insufficient evidence to isolate the cause or establish timing accuracy.

The revised scoring logic judged 5 of 36 possible individual counts across these examples, down from 11. It left six more ambiguous opportunities unrated. Each build awarded 100 points from one detected contact. Fewer judgments demonstrate more conservative scoring. Only annotated landings can tell us whether the timing judgments improved.

We also tested a [Bônus excerpt](https://www.youtube.com/watch?v=5Av5oaL0zaA) with uncertain side (4/39 paired frames) and a [partial Pião](https://www.youtube.com/watch?v=pQc_rpKkEVo) (0/18). Neither produced a label. Three previously inspected council clips served as extra overlap checks for [Basic](https://www.brazilianzoukcouncil.com/educational/movement/frente-e-tras), [Viradinha](https://www.brazilianzoukcouncil.com/educational/movement/viradinha) and [Lateral](https://www.brazilianzoukcouncil.com/educational/movement/lateral). They yielded 0/106, 0/80 and 43/104 usable paired frames respectively. None of these five checks count as new, confirmed examples of a particular lesson.

## Coverage by lesson

The projected test runs the 3D pair through the observer, recognizer and score report. Detector order alternates each frame. The five yaw and frame-rate settings were −42° at 18 fps, −22° at 15, 0° at 12, +22° at 15 and +42° at 18. Both roles stay in separate lanes. The reference bank includes these authored motions. This test measures software consistency, and it bypasses video pose detection.

| Lesson | New real footage, lead / follow | Projected lead | Projected follow |
| --- | --- | ---: | ---: |
| 1 Passo básico | Missing | 5/5 | 5/5 |
| 2 Viradinha | 0/1 · 0/1 | 5/5 | 5/5 |
| 3 Lateral | Missing | 5/5 | 5/5 |
| 4 Soltinho | 0/1 · 0/1 | 5/5 | 5/5 |
| 5 Onda | Missing | 5/5 | 5/5 |
| 6 Básico girando | Missing | 5/5 | 5/5 |
| 7 Giro com deslocamento | Missing | 4/5 | 5/5 |
| 8 Ioiô | Missing | 5/5 | 5/5 |
| 9 Bônus à direita | Missing | 5/5 | 5/5 |
| 10 Improvisação · taught giro simples sequence | Missing | 5/5 | 5/5 |
| 11 Elástico | 0/1 · 0/1 | 5/5 | 5/5 |
| 12 Balanço | Missing | 4/5 | 5/5 |
| 13 Vira-lateral | Missing | 5/5 | 5/5 |
| 14 Giro do condutor | Missing | 5/5 | 5/5 |
| 15 Soltinho circular | Missing | 5/5 | 5/5 |
| 16 Bônus à esquerda | Missing | 5/5 | 5/5 |
| 17 Pião | Missing | 5/5 | 5/5 |
| 18 Pião com saída em diagonal | Missing | 5/5 | 5/5 |
| **Total** | **Three labeled clips** | **88/90** | **90/90** |

Both projected lead failures were abstentions. One exact lesson per role per window counts as a match. Wrong or additional lesson numbers count as errors. Missing trials remain empty. The two alternate lesson blocks run in the shared source suite.

## Repeat locally

The evaluator lives in tests and does not ship in the website. Use consented full-body recordings. Keep the camera still and both pairs of shoes in frame. Log the actual lead side in the original video, the start and end of one full phrase in seconds, and the number of beats in that phrase. Use a separate set of couples for validation. Confirm moves, role changes, contacts and beat boundaries before running the scorer.

Keep the manifest and recordings outside version control. With Playwright and Chromium available, run `node tests/video-audit.cjs /path/to/manifest.json`. Example manifest for a four-beat window at 80 bpm:

```json
[{"file":"take.webm","start":2,"end":5,"fps":18,"lead":"right","lesson":1,"beats":4}]
```

Supply `sourceId` for a reference with a public YouTube ID. The evaluator rejects known IDs. For original recordings it uses a local content hash. It cannot identify cropped copies or verify performer identity. It processes local files in an isolated offline page, prints aggregate results and does not save frames or pose tracks. Inspect challenge cases separately using `challenge` with a reason.

For previously measured landmarks use `node tests/independent.mjs /path/to/manifest.json [full-commit-id]`. Each item specifies video ID, file, lead side, lesson and beats. A file contains duration `t` and timestamped `frames` with `t` and `pts`. Each pose holds image x, y, visibility and world x, y, z for joints 11–16 and 23–32. No instructor video or pose files are distributed with this report. To repeat the model test, set `COMPASSO_SOURCE` to the shared source tree pinned in release.json and run `node tests/projection-audit.mjs`.
