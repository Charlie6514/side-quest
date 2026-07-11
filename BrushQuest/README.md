# 🦷 BrushQuest

A local browser game that makes toothbrushing fun. Plain HTML/JS/CSS, all pixel art
drawn in code, progress saved in `localStorage`. No build step, no dependencies.

## Run it

```
node server.js
```

Then open **http://localhost:8347** (a local server is required — the camera API
needs a secure context, and `localhost` counts).

## How it works

- **Brushing detection** — MediaPipe FaceLandmarker + HandLandmarker (loaded from CDN)
  watch your webcam. "Brushing" = a hand near your mouth + repetitive motion. It's
  deliberately generous; it just needs to stop cheating. If the camera is denied,
  an honor-system timer runs at half coins.
- **Guided session** — 2 minutes: 4 quadrants × 30s, then a 15s tongue bonus round,
  with a pixel mouth diagram showing the current zone. The timer pauses if you stop
  brushing for ~3 seconds.
- **Rewards** — ~50 base coins per full session, multiplied up to x2 by the combo
  meter (builds while you brush continuously, drains when you pause). Daily
  challenges (3 per day) add bonus coins. Brushing **twice a day** grows your streak;
  streak freezes (shop item) protect it from a missed day.
- **Chore quests** — timed scrubbing sessions (3–8 min) verified by the camera in a
  looser mode: any hand in frame + repetitive motion, no face needed, so you can be
  across the room. Same coins/minute as brushing, own combo meter, counts toward
  daily challenges — but capped at 3 coin-earning chores per day. Add chores by
  appending to `CHORES` in `js/data.js`.
- **Shop → House → Closet** — buy pals (cat, robot, wizard tooth), outfits,
  furniture, and house upgrades (starter room → cozy house → grand mansion). In the
  house view your pal walks around while you drag-and-drop furniture onto the grid.
  Outfits are layered slots — hat, accessory, shirt, jacket, pants, shoes — drawn
  in order (pants → shirt → jacket → shoes → accessory → hat) and saved per
  character in the closet.

## Files

- `server.js` — tiny static server
- `js/detection.js` — MediaPipe brushing detection
- `js/session.js` — session loop, combo, results
- `js/state.js` — save data, streak, challenge + purchase rules
- `js/data.js` — item catalog and prices
- `js/sprites.js` — all pixel art (characters, accessories, furniture)
- `js/home|shop|house|closet.js` — screens
- `js/audio.js` / `js/fx.js` — WebAudio jingles, confetti, coin bursts

To reset progress: run `localStorage.removeItem('brushquest_save_v1')` in the console.
