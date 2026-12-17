"use strict";

const previews = {
  platinum: {
    description:
      "Graveler is about to use Earthquake. Should Aipom use Brick Break or switch to Golbat?",
    setup: setupPokePlanner,
    run: advanceTurn,
  },
  arena: {
    description:
      "Grab the blue orb to become the chaser. Tag the runner in 60 seconds or the runner wins.",
    setup: setupArena,
    run() {
      if ($("#round-history").hidden) toggleArena();
      else advanceRound();
    },
  },
  clips: {
    description:
      "I made this entire short by prompting AI. I described the cuts, framing, captions, and sound effects in plain English, without manually editing a single frame.",
    setup: setupShowcase,
    run: toggleEdit,
  },
};

// Switch panels without discarding the playhead in either showcase.
function setupDemo(rounds) {
  const page = previews[current];
  $("#pokeplanner").hidden = current !== "platinum";
  $("#showcase").hidden = current !== "clips";
  $("#arena-views").hidden = current !== "arena";
  for (const link of document.querySelectorAll("#arena-views a")) {
    if (link.hash === location.hash) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  $("#round-history").hidden = !rounds;
  $("#arena-showcase").hidden = current !== "arena" || rounds;
  $("#demo h2").textContent = headings[current];
  $("#description").textContent = rounds
    ? "When should the AI stick with a winning strategy and when should it try something else?"
    : page.description;
  if (rounds) showRound();
  else page.setup();
}

// Use the same precision for the headline rates and the confidence interval.
const percent = (value) => (100 * value).toFixed(1) + "%";

// Connect the trial selector, opening buttons and replay controls.
function setupPokePlanner() {
  // Trial 15 shows a normal hit and Graveler's reply on the first turn.
  state = { plan: 0, trial: 14, turn: 0 };
  $("#different-lead").open = false;
  const select = $("#trial");
  select.replaceChildren();
  plans[0].replays.forEach((_, index) => select.add(new Option(String(index + 1), String(index))));
  select.value = String(state.trial);
  select.onchange = () => {
    state.trial = Number(select.value);
    state.turn = 0;
    updatePokePlanner();
  };

  // Keep the trial fixed when switching openings so the two replays share a seed.
  document.querySelectorAll("#openings button").forEach((button, index) => {
    button.onclick = () => {
      state.plan = index;
      state.turn = 0;
      updatePokePlanner();
    };
  });
  $("#previous").onclick = () => {
    state.turn = Math.max(0, state.turn - 1);
    showTurn();
  };

  $("#method").hidden = true;
  $("#methodLink").setAttribute("aria-expanded", "false");
  $("#methodLink").onclick = () => {
    $("#method").hidden = !$("#method").hidden;
    $("#methodLink").setAttribute("aria-expanded", String(!$("#method").hidden));
  };
  $("#viewPlanner").onclick = () => {
    $("#capture").showModal();
    $("#capture").scrollTop = 0;
    $("#capture").scrollLeft = 0;
  };
  updatePokePlanner();
}

// Show the selected opening’s results and highlight the current trial.
function updatePokePlanner() {
  const plan = plans[state.plan];
  document.querySelectorAll("#openings button").forEach((button, index) => {
    button.setAttribute("aria-pressed", String(index === state.plan));
  });
  $("#wins").textContent = percent(plan.win_probability);
  $("#safe").textContent = percent(plan.deathless_win_probability);
  $("#losses").textContent = plan.expected_deaths.toFixed(2);

  const grid = $("#outcomes");
  grid.replaceChildren();
  plan.trial_outcomes.forEach((outcome, index) => {
    const tile = document.createElement("span");
    tile.className = outcome + (index === state.trial ? " chosen" : "");
    tile.title = "Trial " + (index + 1);
    tile.style.cursor = "pointer";
    tile.onclick = () => {
      $("#trial").value = String(index);
      $("#trial").onchange();
    };
    grid.append(tile);
  });
  if (!reducedMotion.matches) grid.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 250 });

  const range = plan.ci95.win.map(percent).join(" to ");
  const count = plan.replays.length;
  const wins = Math.round(count * plan.win_probability);
  $("#method").textContent =
    `PokePlanner simulated both openings in Python using the same ${count} random seeds. Each square is one battle. Pick a square, then switch openings to compare the two replays. This opening won ${wins} of ${count} battles. The 95% Wilson interval (${range}) measures uncertainty in that estimate under the simulator’s rules.`;
  showTurn();
}

// Display one turn and offer a replay when the battle ends.
function showTurn() {
  const plan = plans[state.plan];
  const replay = plan.replays[state.trial];
  const last = state.turn === replay.length - 1;
  $("#turn").textContent = "Turn " + (state.turn + 1) + " of " + replay.length;
  $("#previous").disabled = state.turn === 0;
  verb.textContent = last ? "Replay" : "Next turn";

  // Append the outcome to a copy so replaying the final turn never duplicates it.
  const lines = [...replay[state.turn]];
  if (last) {
    const results = {
      wipe: "Team wiped.",
      deathless_win: "Won with all five teammates.",
      win_with_loss: "Won with losses.",
    };
    lines.push(results[plan.trial_outcomes[state.trial]]);
  }
  $("#moves").replaceChildren(
    ...lines.map((line) => {
      const p = document.createElement("p");
      p.textContent = line;
      return p;
    }),
  );
}

// Wrap the last turn back to the start of the same battle.
function advanceTurn() {
  const count = plans[state.plan].replays[state.trial].length;
  state.turn = (state.turn + 1) % count;
  showTurn();
}

// Source and edit frame numbers from the 30 fps cut list. The scenes change order.
const moments = {
  intro: [0, 0, "I stacked Speed and the robot so you can see both of them move on a phone."],
  pushups: [
    1578,
    337,
    "The push-ups start almost a minute into the original. I moved them up to the first 12 seconds.",
  ],
  flip: [
    574,
    552,
    "I saved the backflip for last and cut straight from the fall to Speed’s reaction.",
  ],
};

const original = document.querySelector("#original");
const edit = document.querySelector("#edit");
const videos = [original, edit];

// Stop both audio tracks whenever the viewer leaves the showcase or changes scenes.
function pauseClips() {
  for (const video of videos) video.pause();
}

// Cue the same action in each timeline and let the viewer choose which one to watch.
function compareMoment(button) {
  pauseClips();
  const [sourceFrame, editFrame, note] = moments[button.dataset.scene];
  original.currentTime = sourceFrame / 30;
  edit.currentTime = editFrame / 30;
  $("#edit-note").textContent = note;
  for (const choice of document.querySelectorAll("[data-scene]")) {
    choice.setAttribute("aria-pressed", String(choice === button));
  }
}

// Wait to request video data until the showcase opens. Revisiting keeps both playheads.
function setupShowcase() {
  for (const video of videos) {
    if (!video.src) {
      video.preload = "metadata";
      video.src = video.dataset.src;
    }
  }
  updateEditButton();
}

// Native controls and the cube’s A button share the same playback state.
function updateEditButton() {
  if (current !== "clips" || demo.hidden) return;
  verb.textContent = edit.ended ? "Replay edit" : edit.paused ? "Play edit" : "Pause edit";
}

// The original has its own controls. The main action always plays the finished short.
async function toggleEdit() {
  if (!edit.paused) return edit.pause();
  try {
    await edit.play();
    if (matchMedia("(max-width: 700px)").matches) edit.scrollIntoView({ block: "center" });
  } catch (error) {
    if (error.name !== "AbortError")
      $("#edit-note").textContent = "Couldn’t start the edit. Try the controls on the video.";
  }
}

for (const button of document.querySelectorAll("[data-scene]")) {
  button.onclick = () => compareMoment(button);
}

// Playing either version silences the other without losing its place.
for (const video of videos) {
  video.addEventListener("play", () => {
    if (current !== "clips" || demo.hidden) return video.pause();
    for (const other of videos) if (other !== video) other.pause();
    updateEditButton();
  });
}
edit.addEventListener("pause", updateEditButton);
edit.addEventListener("ended", updateEditButton);
window.addEventListener("pagehide", pauseClips);
