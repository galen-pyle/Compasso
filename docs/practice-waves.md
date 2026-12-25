# Compasso practice waves

Use **Practice → Geometry → Studies**. On a phone choose Geometry from the 3D camera menu. Pick a study to open the lesson paused at the teaching moment. Move the slow-motion slider, press Continue to watch the exit or Continuous to repeat the whole figure. Choose Diagonal to hide the guides. [Research and measurement notes](movement-references.md) link directly to the figures and exercises.

## What to practice now

Progress by what you can repeat with control. These are practice suggestions for the current 18 lessons. Advanced demonstrations are for observation and instructor review.

| Stage | Study | Practice and check |
| --- | --- | --- |
| Beginner | 1 · Passo básico, Weight | Start slowly. Say “push, redirect, settle” over each half-basic. Watch the movement marker cross one wide interval and two short ones. Can you name the free foot before the next slow on either side? |
| Foundations | 2 · Viradinha, Rotation | As lead, pause before the follow pivots. Notice the chest opening and which palm stays available. As follow, locate the supporting foot before following the invitation. Rewind and watch the same count in Hand view. |
| Intermediate | 3 · Lateral, Rotation | Compare the solid chest arrow with the dashed hip arrow through count 2. Trace the two lines of travel. Then connect Viradinha to Lateral in lesson 13. Keep both quicks audible in your steps. |
| Advanced | 9 · Bônus and 16 · Bônus à esquerda | Mark the footwork solo. On each side, predict where the follow will return. Use the first four lead contacts to compare the curve with Santos’s figure-eight teaching image. |
| Partner technique | 10 · Improvisação, Axis | Compare the stationary and traveling exits. Identify the support foot, watch the hand rise, and see when the axis disappears. The model hides it when the grip or support is unclear. Don't steer a partner toward a number. |
| Pro study | 18 · Pião with diagonal exit | Watch the last turn in Rotation. Predict the first diagonal landing for each role. Use the second bar to check. Ask a teacher to review the lead, partner comfort and timing before practicing the turn together. |

## Wave 2 · Partner pathways

### 2A · Follow one lane out and back

1. In **Geometry → Studies**, choose Bônus on either side. Leave **Paths** on. Mint traces the lead’s curved path and the dashed amber line traces the follow. The broad curves guide the eye through the midpoints between the shoes. The small circles mark actual planned landings. Match the numbered pointers on the map and the 3D shoes to check a supporting foot.
2. Tap a count and move the slider. **Mirror left** or **Mirror right** compares the same transfer on the other side. **Flag lane** marks a questionable contact for review in this browser. It distinguishes outward and return contacts on each side. Tap the flag again to clear it.
3. Try **Continuous** to watch the follow travel out and back. During the return, pause and tap a count to inspect that part of the route. Choose **→ Basic** or **→ Lateral** for a silent demonstration at the selected pace. The dancers mark the entire path solo. A connecting walk appears where the stance requires it. **End path** restores your lesson.

The six-contact return is an authored exercise based on [Arthur Santos’s Bônus diagram](https://arthurssantos.com/wp-content/uploads/2020/12/Arthur-TIPS.pdf#page=35). Have a teacher check the open lane and the direction of each pivot before practicing together.

### 2B · Compare a release with a rejoin

1. In **Mix moves**, choose **With partner**, **Passo básico** and **Soltinho**. Check **Start with a basic**. The first change frees the hands. The next change brings them together.
2. Choose **Study transition**. Move the slider or use **Show release** and **Show rejoin** when available. The hand camera frames the changing palms. Compare the two sides of a change, then resume the dance. The rings show proximity and connection in the model. They cannot measure pressure, willingness or comfort. A solo mix keeps both dancers’ hands free.
3. Use **Basic instead** to replace an upcoming move. The app keeps the music running and places later calls from the new stance. The option closes three quarters of a practice beat before the transition, before the free foot commits. The correction appears on screen if there is too little time to say it. A timed song only includes calls that fit.

## Sprint plan

Wave 2 is implemented. The remaining sprints are proposed work. Instructor review can change their scope and order.

| Wave | Sprint | Work | Ready when |
| --- | --- | --- | --- |
| 1 · Timing and foundation | 1A | Let a student hear the slow and two quicks, fade verbal cues over repeated basics, then bring cues back on demand. | The marked count, voice and foot contacts stay on the selected track’s clock at both speeds after a pause or seek. |
| | 1B | Add contact-by-contact diagrams for the basic, Viradinha and Lateral, with an instructor-reviewed second starting convention. | Changing starting side updates the correct free foot, spoken cue and diagram for both roles across two phrases. |
| 2 · Partner pathways | 2A · Shipped | Both Bônus directions, a six-contact return, mirrored review and Basic or Lateral exits. | Map and model contacts agree. Each side returns to the opening marks. A reviewer can flag a lane by contact. |
| | 2B · Shipped | Mixed hand-release and rejoin studies, optional opening basic and a basic substitution before a change. | The new route preserves floor contact and count. Solo work draws no paired hold. |
| 3 · Human motion validation | 3A | Collect permissioned, synchronized front and side instructor takes. Record floor scale, timing, lead and follow, grips, confidence, and rights. | Keep independent dancers aside for validation. Reject clips with unresolved identity swaps or obscured shoes. Ship only cleared material. |
| | 3B | Compare the reconstructed rig with held-out contacts and wrist, pelvis and foot paths. Report distance, timing and uncertainty separately. | Publish errors by move, role, tempo and view. A teacher reviews the biggest discrepancies before the models change. |
| 4 · Advanced practice | 4A | Build teacher-led labs for axis changes and Pião exits. Compare repeated takes without treating the thesis as a scoring standard. | Both partners can stop at each preparation, identify their own support, and choose a comfortable exit. No unsupported tilt or force grades. |
| | 4B | Add musical phrase challenges and optional partner feedback for home practice. Compare an individual’s timing across sessions. | Participants can opt out of recording, review and delete a take locally, and repeat a missed transition at a slower pace. |

## Validation for this release

The source dance suite exercises playback, physical constraints, foot placement, contact timing, all ordered mix joins, and camera failure cases. The release tests cover snapshot integrity and in-browser behavior. The following values describe the rendered pair.

- Bônus regression tests compare 768 samples across the two mirrored loops. They check planted shoe positions, swing trails, shoe mesh clearance and agreement between the song and preview clocks. The exit tests compare joint locations immediately before and after each join at both speeds. These tests check animation continuity. Independent instructor capture and review are still outstanding.
- Across the lead and follow in the basic at 88 BPM, mean rise between preparation and projection was 2.43 cm. During the middle of the follow's loaded pivot the mean horizontal pelvis offset was 4.58 cm in Lateral and 4.56 cm in Viradinha.
- At 88 BPM, 656 sampled frames across four cast combinations and four raised-hand figures had a mean horizontal lead wrist to follow support offset of 27.0 cm during the high arch. The test uses a stricter lift cutoff than the visible teaching overlay. This is a comparative rendering measure, with no human target.
- Comparing single-camera pelvis trajectories with the existing instructor tracks produced correlations of 0.9829 in Basic, 0.9942 in Lateral and 0.9736 / 0.9554 for the Viradinha lead / follow. These are checks against inputs already used by the system. They measure one projected trajectory and do not validate a full 3D performance on new dancers.
- The study view works from solved joint locations. It does not estimate the learner's force, score partner comfort, or contain Navarro’s original motion-capture recordings.
