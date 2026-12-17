"use strict";

const strategies = ["Aggressive", "Balanced", "Conservative"];
const roundNumbers = document.querySelector("#round-numbers");
const phaseButtons = document.querySelectorAll("#round-phases button");
// Start just after the opening trials, where the AI can first use its results.
let roundIndex = 3;
let roleView = false;

phaseButtons.forEach((button, index) => {
  button.onclick = () => {
    roleView = index === 1;
    showRound();
  };
});

// Keep keyboard navigation and the A button on the same round.
function advanceRound(step = 1) {
  const count = rounds.length;
  roundIndex = (roundIndex + step + count) % count;
  showRound();
}

// Keep each round button in place so the keyboard focus survives phase changes.
for (const index of rounds.keys()) {
  const button = document.createElement("button");
  button.textContent = index + 1;
  button.onclick = () => {
    roundIndex = index;
    showRound();
  };
  roundNumbers.append(button);
}

function updateRoundNumbers() {
  for (const [i, button] of [...roundNumbers.children].entries()) {
    const r = rounds[i];
    const [strategy, reason] = roleView ? r.action : r.orb;
    button.dataset.reason = reason;
    button.title = `Round ${i + 1} · ${roleView ? r.role : "Orb"} · ${strategy} · ${reason}`;
    button.setAttribute("aria-label", button.title);
    if (i === roundIndex) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  }
}

// One block per completed attempt. Blank slots carry no result.
function drawRoundScores(history, phase, selected) {
  const grid = $("#round-scores");
  grid.replaceChildren();
  const records = strategies.map((policy) => history.filter((r) => r[phase][0] === policy));
  const columns = Math.max(7, ...records.map((attempts) => attempts.length));
  for (const [index, policy] of strategies.entries()) {
    const attempts = records[index];
    const wins = attempts.filter((r) => r.won).length;
    const row = document.createElement("div");
    row.className = "policy-row";
    if (policy === selected) row.classList.add("picked");
    const cells = document.createElement("span");
    cells.setAttribute("aria-hidden", "true");
    for (let i = 0; i < columns; i++) {
      const cell = document.createElement("i");
      if (i < attempts.length) cell.className = attempts[i].won ? "victory" : "defeat";
      cells.append(cell);
    }
    const rate = document.createElement("b");
    rate.textContent = wins + " / " + attempts.length;
    row.append(policy, cells, rate);
    grid.append(row);
  }
}

// Explain the choice using only earlier rounds in the same phase.
function explainChoice(round, phase, history) {
  const [policy, method] = round[phase];
  const role = round.role === "Chaser" ? "chasing" : "escaping";
  const context = roleView ? "while " + role : "in the orb race";
  const attempts = history.filter((r) => r[phase][0] === policy);
  const wins = attempts.filter((r) => r.won).length;
  const last = history.at(-1)?.[phase][0];
  if (phase === "orb" && round === rounds[3])
    return [
      "A random pick pays off",
      "After three losses, the AI picked Aggressive at random, grabbed the orb and tagged the player.",
    ];
  if (phase === "orb" && round === rounds[4])
    return [
      "Same opening, different reason",
      "Aggressive was the only opening with a win. The AI chose it for its record and won again.",
    ];
  if (method === "Baseline")
    return [
      "Testing the options",
      `The AI tries each strategy once ${context} before comparing win rates. This is its first try with ${policy}.`,
    ];
  if (method === "Exploration")
    return [
      last === policy ? "Random pick, same strategy" : "Trying something different",
      last === policy
        ? `The AI picked at random and landed on ${policy} again. Exploration can repeat the previous choice.`
        : `The AI previously chose ${last} ${context}. A random pick gives ${policy} another chance.`,
    ];
  const leaders = strategies.filter((name) => {
    const trials = history.filter((r) => r[phase][0] === name);
    return trials.filter((t) => t.won).length * attempts.length === wins * trials.length;
  });
  if (leaders.length > 1)
    return [
      "A tie at the top",
      `${leaders.length === 3 ? "All three strategies" : leaders.join(" and ")} share the best win rate ${context}. The AI breaks the tie at random and picks ${policy}.`,
    ];
  const choice = roleView ? `${policy} while ${role}` : `${policy} in the orb race`;
  return [
    last === policy ? "Sticking with the leader" : "Following the best record",
    `The AI won ${wins} of ${attempts.length} rounds using ${choice}. That’s the best win rate so far, so it picks ${policy} again.`,
  ];
}

// Chasing and escaping have separate records even when both use the same policy.
function showRound() {
  const round = rounds[roundIndex];
  const phase = roleView ? "action" : "orb";
  const history = rounds.slice(0, roundIndex).filter((r) => !roleView || r.role === round.role);
  const [policy, method] = round[phase];
  updateRoundNumbers();
  phaseButtons[1].textContent = "AI as " + round.role.toLowerCase();
  phaseButtons.forEach((button, i) =>
    button.setAttribute("aria-pressed", String(i === Number(roleView))),
  );
  $("#round-reason").textContent = `Round ${roundIndex + 1} of ${rounds.length} · ${policy} · ${method}`;
  const [title, story] = explainChoice(round, phase, history);
  $("#round-heading").textContent = title;
  $("#round-story").textContent = story;
  $("#round-label").textContent =
    (roleView ? round.role : "Opening") +
    " record before round " +
    (roundIndex + 1) +
    " · wins / tries";
  drawRoundScores(history, phase, policy);
  const outcome = document.createElement("strong");
  outcome.textContent = round.won ? "AI wins" : "Player wins";
  outcome.className = round.won ? "victory" : "defeat";
  $("#round-outcome").replaceChildren(
    outcome,
    round.won
      ? round.role === "Chaser"
        ? " · The AI tagged the player."
        : " · The AI escaped the player."
      : round.role === "Chaser"
        ? " · The player escaped the AI."
        : " · The player tagged the AI.",
  );
  $("#round-role").textContent =
    `Orb race · ${round.orb[0]}  /  ${round.role} · ${round.action[0]}`;
  verb.textContent = roundIndex === rounds.length - 1 ? "First round" : "Next round";
}
