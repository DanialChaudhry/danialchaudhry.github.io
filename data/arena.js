// Frame indices in the exported 60 fps clips. The reel has its own cuts and timing.
const arenaClips = [
  {
    title: "Highlight reel",
    file: "00-highlight-reel.mp4",
    description:
      "Watch the AI switch between racing for the orb, chasing the player and escaping. Each cut jumps to a different decision.",
    frames: 2522,
    marks: [
      [0, "Yield"],
      [302, "Explore"],
      [488, "Win"],
      [701, "Reuse"],
      [1091, "Dash"],
      [1523, "Timeout"],
      [1910, "Sidestep"],
      [2210, "Navigation"],
    ],
  },
  {
    title: "Contest the orb",
    file: "01-contest-and-collect.mp4",
    description:
      "The player turns away. The AI goes for the lower orb, turns blue and starts chasing.",
    frames: 300,
    marks: [
      [22, "Contest Orb"],
      [130, "Approach"],
      [256, "Closing on orb"],
      [292, "AI is blue"],
    ],
  },
  {
    title: "Give up the orb",
    file: "02-yield-and-reposition.mp4",
    description:
      "The AI gives up the race to the orb. Watch it move right to make room for an escape before the player gets there.",
    frames: 120,
    marks: [
      [8, "Yield"],
      [86, "Moves right"],
    ],
  },
  {
    title: "Sprint chase",
    file: "03-sprint-chase.mp4",
    description:
      "Sprinting works in a straight line. When the player turns, the AI overshoots and has to circle back.",
    frames: 180,
    marks: [
      [30, "Sprint active"],
      [114, "Player turns"],
      [132, "Overshoot"],
      [177, "AI turns back"],
    ],
  },
  {
    title: "Dash to tag",
    file: "04-dash-to-tag.mp4",
    description:
      "Watch the gap between the blocks on the right. The AI dashes into range and tags the player. Try half speed to catch it.",
    frames: 180,
    marks: [
      [60, "Active dash"],
      [72, "Tag confirmed"],
      [96, "Activated dash"],
    ],
  },
  {
    title: "Sidestep",
    file: "05-sidestep-escape.mp4",
    description:
      "The AI dodges upward at the right wall. It buys a moment of space, but the player still wins this round.",
    frames: 120,
    marks: [
      [51, "Closing in"],
      [75, "Active sidestep"],
      [96, "Activated sidestep"],
    ],
  },
  {
    title: "Sprint escape",
    file: "06-sprint-escape.mp4",
    description:
      "The AI sprints around the lower-left edge. In two seconds, the gap between the two characters more than doubles.",
    frames: 240,
    marks: [
      [36, "Under pressure"],
      [75, "Sprint starts"],
      [132, "Accelerating away"],
      [192, "Clear separation"],
    ],
  },
  {
    title: "Obstacle turn",
    file: "07-obstacle-navigation.mp4",
    description:
      "The AI turns left below the upper block and follows its edge. Watch where the chaser changes direction.",
    frames: 312,
    marks: [
      [24, "Approach"],
      [168, "Turns left"],
      [264, "Up the left edge"],
    ],
  },
  {
    title: "Beat the clock",
    file: "08-survive-to-timeout.mp4",
    description:
      "The AI escapes one last approach near the upper-right block. After 60 seconds without a tag, the runner wins.",
    frames: 207,
    marks: [
      [96, "Still clear"],
      [138, "Timeout win"],
    ],
  },
  {
    title: "Adaptive policy",
    file: "09-adaptive-policy.mp4",
    description:
      "Watch the gold arrow. In round 4, the AI tries Aggressive at random and wins. In round 5, it picks Aggressive because it has the best record so far.",
    frames: 789,
    marks: [
      [18, "R4 · Explore"],
      [72, "R4 · Orb pickup"],
      [342, "R4 · Win"],
      [445, "R5 · Best known"],
    ],
  },
];
