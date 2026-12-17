# Danial Chaudhry’s portfolio

I wanted people to try each project before reading about the implementation. I borrowed the idea of a rotating menu from the GameCube and used each face for a different project or my contact info.

Open `index.html` in a browser. There’s no build step. Click a label, swipe, or use the arrow keys to turn the cube. Press **A** to open a project and **B** or **Escape** to go back.

## Things to try

- **PokePlanner** — Pick a trial and switch between Brick Break and Golbat. Both openings use the same random seed for that trial. The portfolio replays battles I ran in Python. The [full planner](https://danialchaudhry.github.io/pokeplanner/demos/) lets you test your own opening.
- **Adaptive Pursuit Arena** — Watch the gold arrow in the first clip. The opponent tries an aggressive opening at random, wins, then chooses it again based on that result. Use the timestamps to freeze a decision or play the chase at half speed. Open **Strategy lab** to step through 25 rounds and see which strategies the AI chose.
- **AI Clip Editor** — Compare the original iShowSpeed robot challenge with my 25-second vertical edit. Choose a moment to cue both videos. I moved the push-ups earlier so the short ends on the backflip and Speed’s reaction.

## How it works

CSS positions the faces in 3D. [portfolio.js](scripts/portfolio.js) handles navigation and keeps the selected face in the URL, so a link ending in `#arena/showcase` opens the Unity gameplay clips.

[artwork.js](scripts/artwork.js) draws the glass rim once and reuses it on each face. Only the visible face needs fresh artwork as the cube moves.

[demos.js](scripts/demos.js) runs the previews. I keep the [battle records](data/battles.js) separate so the replay controls are easy to read without scrolling through 128 battles.

[arena.js](scripts/arena.js) loads one clip at a time. The [checkpoints](data/arena.js) use frame numbers from the 60 fps exports, so I can pause on a brief sidestep or dash. The recordings show decisions from a playtest. They don’t establish a win rate or prove that learning beats a fixed strategy.

[Strategy lab](scripts/rounds.js) reads the [25 rounds](data/rounds.js) in order. Select a round to see the earlier wins and losses behind each choice. The AI keeps separate records for racing to the orb, chasing and escaping. After trying each strategy once in a phase, it explores 20% of the time.

## AI Clip Editor credits

The footage features iShowSpeed. I made the entire short through AI prompts. I described how to reorder the shots, frame the action for a phone, and time the captions and sound effects. The edit includes synthesized robot sounds and three [Mixkit sound effects](https://mixkit.co/license/modal/sfxFree/) (Cartoon String Suspense, Metallic Boing Hit and Soft Quick Punch).
