/**
 * Draws the geometric AS monogram directly onto a 2D canvas context
 * so spaceship insignias stay razor-sharp at any DPR with 0 KB asset fetch.
 */
export function drawAsEmblem(ctx, width, height, fill = "#ffffff") {
  ctx.save();
  ctx.fillStyle = fill;
  const sx = width / 120;
  const sy = height / 84;
  ctx.translate(-width / 2, -height / 2);
  ctx.scale(sx, sy);

  // Slanted geometric "A"
  ctx.beginPath();
  ctx.moveTo(4, 78);
  ctx.lineTo(43, 6);
  ctx.lineTo(61, 6);
  ctx.lineTo(39, 48);
  ctx.lineTo(72, 48);
  ctx.lineTo(76, 58);
  ctx.lineTo(30, 58);
  ctx.lineTo(21, 78);
  ctx.closePath();
  ctx.fill();

  // Interlocked geometric "S"
  ctx.beginPath();
  ctx.moveTo(68, 6);
  ctx.lineTo(116, 6);
  ctx.lineTo(108, 21);
  ctx.lineTo(79, 21);
  ctx.lineTo(92, 48);
  ctx.lineTo(74, 78);
  ctx.lineTo(57, 48);
  ctx.lineTo(75, 48);
  ctx.lineTo(64, 26);
  ctx.lineTo(56, 41);
  ctx.lineTo(47, 26);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}
