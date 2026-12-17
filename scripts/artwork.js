"use strict";

// Build a linear fill from the color stops shared by the glass and artwork.
function gradient(ctx, x, y, endX, endY, stops) {
  const fill = ctx.createLinearGradient(x, y, endX, endY);
  stops.forEach(([offset, color]) => fill.addColorStop(offset, color));
  return fill;
}

// Fill a closed shape from a list of canvas coordinates.
function polygon(ctx, points, fill) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

// Fade a highlight into the surrounding glass without a hard edge.
function glow(ctx, x, y, radius, color) {
  const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, "transparent");
  ctx.fillStyle = light;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

// Draw the rim on a 1000-unit grid with extra resolution for high-density screens.
function paintBevel(canvas) {
  const ctx = canvas.getContext("2d");
  ctx.scale(1.5, 1.5);
  const silver = [
    [0, "#424461"],
    [0.06, "#93b1c7"],
    [0.17, "#a1c5d2"],
    [0.42, "#d7d9ea"],
    [0.72, "#e5dbf9"],
    [0.9, "#a3a7c1"],
    [1, "#48516c"],
  ];
  const edge = gradient(ctx, 0, 0, 870, 1020, [
    [0, "#b9d7e8"],
    [0.18, "#497495"],
    [0.41, "#172851"],
    [0.63, "#2a2765"],
    [0.8, "#6073ab"],
    [1, "#7f73a5"],
  ]);

  // Inset each rounded border so its corners follow the outside edge.
  function band(inset, width, color) {
    ctx.beginPath();
    ctx.roundRect(inset, inset, 1000 - 2 * inset, 1000 - 2 * inset, Math.max(8, 71 - inset * 0.79));
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  band(30, 59, "#0d1025");
  band(27, 50, edge);
  band(5, 4, "#b2c8e89c");
  band(13, 11, "#0a1029b3");
  band(20, 3, "#b5c3ff83");
  band(33, 15, "#0b162784");
  band(49, 4, "#ffffff57");
  band(60, 13, "#0b101d78");
  band(69, 3, "#a9baff35");

  // Rotate the same pair of highlights around the frame so the corner seams meet.
  const tints = ["#cde6f9", "#a8a4ce", "#656ab3", "#5c91b0"];
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.translate(500, 500);
    ctx.rotate((i * Math.PI) / 2);
    ctx.translate(-500, -500);
    const stripe = gradient(ctx, 0, 0, 0, 70, [
      [0, tints[i] + "21"],
      [0.18, tints[i] + "9a"],
      [0.37, "#5c63896b"],
      [0.61, "#090f2388"],
      [1, tints[i] + "20"],
    ]);
    polygon(
      ctx,
      [
        [35, 10],
        [965, 10],
        [918, 68],
        [82, 68],
      ],
      stripe,
    );
    polygon(
      ctx,
      [
        [46, 9],
        [954, 9],
        [943, 20],
        [57, 20],
      ],
      i === 0 ? gradient(ctx, 0, 0, 1000, 0, silver) : tints[i] + "44",
    );
    polygon(
      ctx,
      [
        [55, 20],
        [94, 68],
        [72, 58],
        [22, 29],
      ],
      "#daeaff30",
    );
    polygon(
      ctx,
      [
        [14, 54],
        [67, 92],
        [61, 70],
        [29, 25],
      ],
      "#05091e77",
    );
    polygon(
      ctx,
      [
        [50, 28],
        [87, 66],
        [75, 63],
      ],
      "#eafcff67",
    );
    ctx.restore();
  }
  band(42, 2, "#dbecff49");
  band(1.6, 2.5, "#abc0ff73");

  ctx.globalCompositeOperation = "screen";
  glow(ctx, 260, 15, 115, "#aeefff41");
  glow(ctx, 856, 18, 94, "#ffeaff65");
  glow(ctx, 976, 843, 73, "#a895ff65");
  glow(ctx, 129, 981, 95, "#699bff49");
  ctx.globalCompositeOperation = "source-over";
  const shine = gradient(ctx, 150, 0, 500, 750, [
    [0, "#f7ffff23"],
    [0.42, "#f1ffff01"],
    [1, "#f1ffff00"],
  ]);
  polygon(
    ctx,
    [
      [69, 72],
      [933, 72],
      [933, 126],
      [68, 470],
    ],
    shine,
  );
}

// Draw the floating initials on the home face.
function drawMark(ctx, time) {
  ctx.save();
  ctx.translate(500, ctx.canvas.height / 2 + Math.sin(time * 1.4) * 9);
  ctx.scale(0.95, 0.95);
  glow(ctx, 0, 0, 410, "#7395ff55");
  const top = gradient(ctx, -320, -260, 280, -20, [
    [0, "#a8f2ff"],
    [0.5, "#e0e7ff"],
    [1, "#ac97ff"],
  ]);
  const left = gradient(ctx, -255, -110, 10, 290, [
    [0, "#9ce7ff"],
    [0.6, "#688dff"],
    [1, "#6762e4"],
  ]);
  const right = gradient(ctx, 0, -80, 265, 190, [
    [0, "#ddccff"],
    [0.52, "#aa8bfa"],
    [1, "#6652dc"],
  ]);
  const path = [
    [-277, -148],
    [-196, -192],
    [0, -86],
    [0, 240],
    [-277, 88],
    [-277, -85],
    [-205, -46],
    [-205, 47],
    [-77, 117],
    [-77, -43],
  ];
  const other = [
    [25, -86],
    [283, -226],
    [283, -139],
    [101, -40],
    [101, 114],
    [283, 15],
    [283, 101],
    [25, 241],
  ];
  const crown = [
    [-257, -217],
    [-2, -352],
    [255, -218],
    [177, -175],
    [-2, -270],
    [-102, -216],
    [12, -153],
    [-65, -112],
  ];
  ctx.translate(0, 43);

  // Offset the dark copy to give the initials a little depth.
  for (const shape of [path, other, crown]) {
    polygon(
      ctx,
      shape.map(([x, y]) => [x, y + 19]),
      "#35317f",
    );
  }
  for (const [shape, color] of [
    [path, left],
    [other, right],
    [crown, top],
  ]) {
    polygon(ctx, shape, color);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#e2faff88";
    ctx.stroke();
  }
  ctx.restore();
}

// Trace an open line for the arena grid, trails and timeline cursor.
function streak(ctx, points, color, width) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

// Shade a runner with a bright spot above its center.
function orb(ctx, x, y, r, color) {
  glow(ctx, x, y, r * 2.5, color + "65");
  const fill = ctx.createRadialGradient(x - r * 0.3, y - r * 0.43, 1, x, y, r);
  fill.addColorStop(0, "#fff");
  fill.addColorStop(0.4, color);
  fill.addColorStop(1, "#1b1840");
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fill();
}

// Flatten the arena floor, then undo that scale for the two runners.
function drawArena(ctx, time) {
  ctx.save();
  ctx.translate(500, 288);
  ctx.scale(1, 0.48);
  const floor = ctx.createRadialGradient(0, 0, 0, 0, 0, 370);
  floor.addColorStop(0, "#235f83");
  floor.addColorStop(1, "#111640");
  ctx.fillStyle = floor;
  ctx.beginPath();
  ctx.arc(0, 0, 370, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#67f2ff";
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  for (let i = -350; i <= 350; i += 70) {
    streak(
      ctx,
      [
        [-380, i],
        [380, i],
      ],
      "#76e7ff37",
      2,
    );
    streak(
      ctx,
      [
        [i, -380],
        [i, 380],
      ],
      "#76e7ff37",
      2,
    );
  }
  ctx.restore();
  for (const [x, y] of [
    [-105, -100],
    [105, 100],
  ]) {
    polygon(
      ctx,
      [
        [x - 36, y - 72],
        [x + 36, y - 72],
        [x + 36, y + 65],
        [x - 36, y + 65],
      ],
      "#5267be",
    );
    polygon(
      ctx,
      [
        [x - 36, y - 72],
        [x + 36, y - 72],
        [x + 36, y - 10],
        [x - 36, y - 10],
      ],
      "#9bd0ff",
    );
  }

  for (const [angle, color] of [
    [time * 0.7, "#61fff1"],
    [time * 0.7 + 2.2, "#ff758f"],
  ]) {
    for (let i = 0; i < 18; i++) {
      const a = angle - i * 0.048;
      ctx.globalAlpha = 1 - i / 18;
      streak(
        ctx,
        [
          [265 * Math.cos(a), 265 * Math.sin(a)],
          [265 * Math.cos(a - 0.05), 265 * Math.sin(a - 0.05)],
        ],
        color,
        12,
      );
    }
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(265 * Math.cos(angle), 265 * Math.sin(angle) - 39);
    ctx.scale(1, 2.08);
    orb(ctx, 0, 0, 38, color);
    ctx.restore();
  }
  ctx.restore();
}

// Fit the matchup screenshot into the narrow window on the project face.
function drawMatchup(ctx, time) {
  const image = $("#matchup");
  if (!image.naturalWidth) return;
  ctx.save();
  ctx.translate(500, 254 + Math.sin(time * 1.4) * 7);
  ctx.rotate(-0.022);
  ctx.shadowColor = "#070f20";
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 15;
  ctx.fillStyle = "#142a29";
  ctx.beginPath();
  ctx.roundRect(-412, -190, 824, 380, 24);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "#9af2d6";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.clip();

  // Crop to the two move lists. The dialog shows the entire screenshot.
  ctx.drawImage(
    image,
    0,
    (image.naturalWidth * 149) / 964,
    image.naturalWidth,
    (image.naturalWidth * 466) / 964,
    -412,
    -190,
    824,
    380,
  );
  ctx.restore();
}

// Animate a sample waveform under the playhead.
function drawClips(ctx, time) {
  ctx.save();
  ctx.translate(500, 270);
  ctx.rotate(-0.05);
  const c = gradient(ctx, -350, 0, 350, 0, [
    [0, "#4be1ed"],
    [0.5, "#c2a4ff"],
    [1, "#ff739e"],
  ]);
  ctx.fillStyle = c;
  for (let i = 0; i < 63; i++) {
    const x = (i - 31) * 11;
    const h =
      (20 + 108 * Math.pow(Math.cos(i * 0.12 + time * 0.55), 2)) *
      (0.52 + 0.48 * Math.cos(i * 3.79) ** 2);
    ctx.fillRect(x, -h, 7, h * 2);
  }
  for (let i = 0; i < 5; i++) ctx.fillRect(-340 + i * 140, 151, 126, 18);
  const cursor = Math.sin(time * 0.7) * 308;
  streak(
    ctx,
    [
      [cursor, -172],
      [cursor, 185],
    ],
    "#fff",
    6,
  );
  polygon(
    ctx,
    [
      [cursor - 22, -180],
      [cursor + 22, -180],
      [cursor, -154],
    ],
    "#fff",
  );
  ctx.restore();
}

// Skip the hidden canvases while the cube is idle.
function drawArt(time) {
  const ctx = art[current];
  if (!ctx) return;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const draw = {
    home: drawMark,
    arena: drawArena,
    platinum: drawMatchup,
    clips: drawClips,
  };
  draw[current](ctx, time);
}
