"use strict";

const arenaVideo = document.querySelector("#arena-video");
const clipPicker = document.querySelector("#arena-picks");
const checkpoints = document.querySelector("#arena-marks");
const speedButton = document.querySelector("#arena-speed");
const fps = 60;
let selectedClip;
let activeMark = -1;

// The policy comparison is the quickest way to see what changes between rounds.
function setupArena() {
  if (!selectedClip) selectClip(arenaClips[9], false);
  updateArenaButton();
}

// Show hundredths so two nearby decisions don't share the same timestamp.
function timestamp(frame) {
  return (frame / fps).toFixed(2) + "s";
}

// Pause just inside the target frame to avoid rounding down to the previous frame.
function cueFrame(frame) {
  arenaVideo.pause();
  arenaVideo.currentTime = (frame + 0.25) / fps;
  revealPlayer();
}

// Keep the video visible when a phone user chooses a clip below the fold.
function revealPlayer() {
  const box = arenaVideo.getBoundingClientRect();
  if (box.top < 0 || box.bottom > innerHeight) {
    arenaVideo.scrollIntoView({ block: "start", behavior: "instant" });
  }
}

// Load just the selected MP4. Each clip has its own timeline, including the reel.
function selectClip(clip, play) {
  selectedClip = clip;
  activeMark = -1;
  arenaVideo.pause();
  arenaVideo.src = "assets/arena/" + clip.file;
  arenaVideo.preload = "auto";
  arenaVideo.setAttribute("aria-label", clip.title);
  $("#arena-title").textContent = clip.title;
  $("#arena-note").textContent = clip.description;
  $("#arena-duration").textContent = timestamp(clip.frames);

  for (const button of clipPicker.children) {
    button.setAttribute("aria-pressed", String(button.dataset.file === clip.file));
  }

  checkpoints.replaceChildren();
  for (const [frame, label] of clip.marks) {
    const mark = document.createElement("button");
    const time = document.createElement("span");
    time.textContent = timestamp(frame);
    mark.append(time, label);
    mark.onclick = () => cueFrame(frame);
    checkpoints.append(mark);
  }
  if (play) {
    revealPlayer();
    if (!reducedMotion.matches) toggleArena();
  }
}

// Some moves are only 12 frames apart. Track the displayed frame between seek events.
let frameRequest;
function trackArenaFrame(_, frame) {
  if (!arenaVideo.paused) {
    followArenaTime(frame.mediaTime);
    frameRequest = arenaVideo.requestVideoFrameCallback(trackArenaFrame);
  }
}

// On a paused seek, use the playhead rather than waiting for playback to resume.
function followArenaTime(seconds = arenaVideo.currentTime) {
  if (!selectedClip) return;
  const frame = Math.floor(seconds * fps + 0.001);
  const next = selectedClip.marks.findLastIndex(([at]) => at <= frame);
  if (next === activeMark) return;
  checkpoints.children[activeMark]?.removeAttribute("aria-current");
  checkpoints.children[next]?.setAttribute("aria-current", "time");
  activeMark = next;
}

// Ignore late media events after the cube has turned to another project.
function updateArenaButton() {
  if (current !== "arena" || demo.hidden || $("#arena-showcase").hidden) return;
  verb.textContent = arenaVideo.ended ? "Replay" : arenaVideo.paused ? "Play clip" : "Pause";
}

// The keyboard, native player and A button control the same playhead.
async function toggleArena() {
  if (!arenaVideo.paused) return arenaVideo.pause();
  revealPlayer();
  try {
    await arenaVideo.play();
  } catch (error) {
    if (error.name !== "AbortError")
      $("#arena-note").textContent = "Use the video controls to start playback.";
  }
}

// Lead with the learning example, then offer the reel and the individual moves.
for (const index of [9, 0, 1, 2, 3, 4, 5, 6, 7, 8]) {
  const clip = arenaClips[index];
  const button = document.createElement("button");
  const number = document.createElement("span");
  number.textContent = String(clipPicker.childElementCount + 1).padStart(2, "0");
  number.setAttribute("aria-hidden", "true");
  button.dataset.file = clip.file;
  button.append(number, clip.title);
  button.onclick = () => selectClip(clip, true);
  clipPicker.append(button);
}

// Slow motion makes the few frames between a dash and a tag easier to inspect.
speedButton.onclick = () => {
  arenaVideo.playbackRate = arenaVideo.playbackRate === 0.5 ? 1 : 0.5;
  arenaVideo.defaultPlaybackRate = arenaVideo.playbackRate;
};
arenaVideo.addEventListener("ratechange", () =>
  speedButton.setAttribute("aria-pressed", String(arenaVideo.playbackRate === 0.5)),
);
for (const event of ["pause", "play", "ended", "loadedmetadata"])
  arenaVideo.addEventListener(event, updateArenaButton);
if ("requestVideoFrameCallback" in arenaVideo) {
  arenaVideo.addEventListener("playing", () => {
    if (frameRequest !== undefined) arenaVideo.cancelVideoFrameCallback(frameRequest);
    frameRequest = arenaVideo.requestVideoFrameCallback(trackArenaFrame);
  });
} else {
  arenaVideo.addEventListener("timeupdate", () => followArenaTime());
}
for (const event of ["seeked", "loadeddata", "pause"]) {
  arenaVideo.addEventListener(event, () => followArenaTime());
}
arenaVideo.addEventListener("error", () => {
  $("#arena-note").textContent = "This clip could not load. Try another clip or reload the page.";
});
window.addEventListener("pagehide", () => arenaVideo.pause());
