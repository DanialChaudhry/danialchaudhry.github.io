"use strict";

const $ = (selector) => document.querySelector(selector);
const stage = $("#stage"),
  cube = $("#cube"),
  tilt = $("#tilt"),
  demo = $("#demo");
const verb = $("#verb");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const sides = [...document.querySelectorAll(".side")];
const headings = {
  platinum: "PokePlanner",
  arena: "Adaptive Pursuit Arena",
  clips: "AI Clip Editor",
  about: "About & Contact",
};

// Each turn cancels the rotation assigned to that face in CSS.
const turns = { home: [0, 0], platinum: [-90, 0], arena: [0, 90], clips: [0, -90], about: [90, 0] };
const directions = {
  ArrowUp: "platinum",
  ArrowLeft: "arena",
  ArrowRight: "clips",
  ArrowDown: "about",
};
const reverse = {
  platinum: "ArrowDown",
  arena: "ArrowRight",
  clips: "ArrowLeft",
  about: "ArrowUp",
};
let current = "home",
  state = {};
const pointer = { x: 0, y: 0 };

// Draw the frame once and reuse it on every side.
const frame = document.createElement("canvas");
frame.width = frame.height = 1500;
paintBevel(frame);
const rim = frame.toDataURL();

const art = {};
for (const side of sides) {
  const glass = document.createElement("div");
  glass.className = "glass";
  const bevel = new Image();
  bevel.src = rim;
  bevel.alt = "";
  bevel.className = "bevel";
  side.prepend(glass, bevel);

  // The back of the cube only needs glass and a rim.
  if (!side.id) continue;
  const depth = document.createElement("div");
  depth.className = "depth";
  side.prepend(depth);

  // The About face uses a portrait instead of animated artwork.
  if (side.id !== "about") {
    const canvas = document.createElement("canvas");
    canvas.className = "art";
    canvas.setAttribute("aria-hidden", "true");
    canvas.width = 1000;
    canvas.height = side.id === "home" ? 760 : 530;
    depth.after(canvas);
    art[side.id] = canvas.getContext("2d");
  }

  if (side.id !== "home") {
    const controls = document.createElement("div");
    controls.className = "actions";
    controls.innerHTML =
      '<button class="back" data-go="home"><span class="key">B</span>Home</button>';
    const action = side.id === "about" ? "View résumé" : "Open showcase";
    controls.innerHTML += `<button data-open><span class="key">A</span>${action}</button>`;
    side.querySelector(".surface").append(controls);
  }
}

// The full-size page opens in place, including on phones without a built-in PDF viewer.
const resumeZoom = $("#resume-zoom");
$("#resume-preview").onclick = () => {
  resumeZoom.showModal();
  resumeZoom.querySelector("div").scrollTo(0, 0);
};

// Only the offline preview needs a copy of the PDF as a data URL.
if (location.protocol === "file:") {
  const localDownload = document.createElement("script");
  localDownload.src = "data/resume.js";
  document.head.append(localDownload);
}

// Restore the cube or its open panel from the URL, including Back and Forward.
function route() {
  if (resumeZoom.open) resumeZoom.close();
  const [key, page] = location.hash.slice(1).split("/");
  const face = key === "contact" ? "about" : Object.hasOwn(turns, key) ? key : "home";
  // Older demo links still open the corresponding showcase.
  const rounds = face === "arena" && page === "rounds";
  const profile = face === "about" && page === "profile";
  const open =
    profile ||
    rounds ||
    (Object.hasOwn(previews, face) && (page === "showcase" || page === "demo"));
  if (open && page === "demo") history.replaceState(null, "", "#" + face + "/showcase");
  if (!open || face !== "clips") pauseClips();
  if (!open || face !== "arena" || rounds) arenaVideo.pause();
  const leavingDemo = !demo.hidden;

  // Pull back briefly so the near corner fits on screen halfway through a turn.
  if (face !== current && !open && !leavingDemo && !reducedMotion.matches) {
    const outgoing = document.getElementById(current);
    outgoing.classList.add("leaving");
    clearTimeout(outgoing.expiry);
    outgoing.expiry = setTimeout(() => outgoing.classList.remove("leaving"), 430);
    const shrink = innerWidth < innerHeight ? 0.72 : 0.84;
    $("#view").animate([{ scale: 1 }, { scale: shrink, offset: 0.32 }, { scale: 1 }], {
      duration: 750,
      easing: "cubic-bezier(.35,.55,.4,1)",
    });
  }

  document.getElementById(face).classList.remove("leaving");
  stage.hidden = open;
  demo.hidden = !open;
  current = face;
  document.title =
    face === "home"
      ? "Danial Chaudhry · Software Portfolio"
      : headings[face] +
        (profile ? " · Résumé" : rounds ? " · Strategy lab" : open ? " · Showcase" : "") +
        " · Danial Chaudhry";

  // Keep Tab from landing on controls behind the visible face.
  for (const side of sides) side.inert = side.id !== face;
  const [pitch, yaw] = turns[face];
  cube.style.transform = "rotateX(" + pitch + "deg) rotateY(" + yaw + "deg)";

  if (open) {
    $("#projects").hidden = profile;
    $("#profile").hidden = !profile;
    if (!profile) setupDemo(rounds);
    const title = profile ? "profile-title" : "detail-title";
    demo.setAttribute("aria-labelledby", title);
    document.getElementById(title).focus({ preventScroll: true });
    scrollTo(0, 0);
  } else {
    drawArt(0);
    if (leavingDemo)
      document.getElementById(face).querySelector("[data-open]")?.focus({ preventScroll: true });
    else if (document.activeElement !== document.body) document.activeElement.blur();
  }
}

// Record one navigation step. Calling pushState does not fire hashchange.
function go(to) {
  if (to === location.hash.slice(1) || (!location.hash && to === "home")) return;

  // Home clears the fragment without changing the path where the site is hosted.
  history.pushState(null, "", to === "home" ? location.href.split("#")[0] : "#" + to);
  route();
}

// The opposite arrow from a project points back to the center.
function step(direction) {
  if (current === "home") go(directions[direction]);
  else if (direction === reverse[current]) go("home");
  else if (directions[direction] !== current) go(directions[direction]);
}

// Use the same destination for clicks and the keyboard shortcut.
function openFace() {
  go(current === "about" ? "about/profile" : current + "/showcase");
}

// Close the demo first, then return to the home face.
function back() {
  go(demo.hidden ? "home" : current);
}

// Pick the nearest edge, using the larger offset for diagonal gestures.
function directionFromOffset(x, y) {
  if (Math.abs(x) > Math.abs(y)) return x < 0 ? "ArrowLeft" : "ArrowRight";
  return y < 0 ? "ArrowUp" : "ArrowDown";
}

// A swipe can dispatch a click on the face that just rotated into view.
let down,
  lastSwipe = -1000;
stage.addEventListener("click", (event) => {
  if (performance.now() - lastSwipe < 250) {
    event.preventDefault();
    return;
  }

  const nav = event.target.closest("[data-go]");
  if (nav) go(nav.dataset.go);
  else if (!event.target.closest("a") && event.target.closest(".project .surface, #about .surface"))
    openFace();
  else if (current === "home" && event.target.closest("#home")) {
    const rect = $("#home .surface").getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5,
      y = (event.clientY - rect.top) / rect.height - 0.5;
    if (Math.max(Math.abs(x), Math.abs(y)) > 0.325) step(directionFromOffset(x, y));
  }
});

stage.addEventListener("pointerdown", (event) => {
  if (event.isPrimary && event.button === 0) down = { x: event.clientX, y: event.clientY };
});
stage.addEventListener("pointercancel", () => {
  down = null;
});
stage.addEventListener("pointerup", (event) => {
  if (!down || !event.isPrimary) return;
  const x = event.clientX - down.x,
    y = event.clientY - down.y;
  down = null;
  if (Math.max(Math.abs(x), Math.abs(y)) < 32) return;
  lastSwipe = performance.now();
  // Dragging left pulls the right side of the cube into view.
  step(directionFromOffset(-x, -y));
});

stage.addEventListener("pointermove", (event) => {
  if (event.pointerType === "mouse") {
    pointer.x = event.clientX / innerWidth - 0.5;
    pointer.y = event.clientY / innerHeight - 0.5;
  }
});
stage.addEventListener("pointerleave", () => {
  pointer.x = 0;
  pointer.y = 0;
});

window.addEventListener("hashchange", route);
window.addEventListener("keydown", (event) => {
  if ($("#capture").open || event.altKey || event.metaKey || event.ctrlKey) return;

  if (event.repeat || document.fullscreenElement) return;
  if (resumeZoom.open) {
    if (event.key.toLowerCase() === "b") resumeZoom.close();
    return;
  }
  if (event.target.matches?.("select") && event.key !== "Escape") return;
  if (
    current === "arena" &&
    !demo.hidden &&
    !$("#round-history").hidden &&
    ["ArrowRight", "ArrowLeft"].includes(event.key)
  ) {
    event.preventDefault();
    advanceRound(event.key === "ArrowLeft" ? -1 : 1);
    return;
  }
  if (event.key === "Escape" || event.key.toLowerCase() === "b") {
    back();
    return;
  }
  if (
    event.key.toLowerCase() === "a" ||
    (event.key === "Enter" && document.activeElement === document.body)
  ) {
    if (!demo.hidden) previews[current]?.run();
    else if (current !== "home") openFace();
    return;
  }
  if (demo.hidden && Object.hasOwn(directions, event.key)) {
    event.preventDefault();
    step(event.key);
  }
});
$("#exit").onclick = back;
$("#profile-exit").onclick = back;
$("#run").onclick = () => previews[current].run();

let lastDraw = 0,
  pitch = -5,
  yaw = -8;

// Keep the cube still while a full-screen project is open.
function tick(ms) {
  if (demo.hidden && !reducedMotion.matches) {
    const t = ms / 1000;
    const strength = current === "home" ? 1 : 0.58;
    pitch += (-5 * strength + Math.cos(t * 0.58) * 3 * strength - pointer.y * 10 - pitch) * 0.07;
    // Keep the pointer offset smaller than the swing so the cube always turns both ways.
    const targetYaw = (pointer.x * 8 - Math.cos(t * 0.65) * 8) * strength;
    yaw += (targetYaw - yaw) * 0.07;
    const roll = (1.65 + 1.7 * Math.sin(t * 0.47)) * strength;
    const lift = Math.sin(t * 0.87) * 0.75;
    // On portrait screens, offset the sideways travel of the front face as it turns.
    const shift = innerWidth < innerHeight ? -50 * Math.sin(yaw * Math.PI / 180) : 0;
    tilt.style.transform = `translateZ(calc(-1 * var(--half))) translate(${shift}cqw, ${lift}cqw)
      rotateZ(${roll}deg) rotateX(${pitch}deg) rotateY(${yaw}deg)`;

    // The artwork can redraw at 30 fps while CSS keeps the cube moving smoothly.
    if (ms - lastDraw > 33) {
      drawArt(t);
      lastDraw = ms;
    }
  }
  requestAnimationFrame(tick);
}

// A direct link can show the planner face before the screenshot finishes loading.
$("#matchup").addEventListener("load", () => {
  if (current === "platinum") drawArt(0);
});
route();
requestAnimationFrame(tick);
