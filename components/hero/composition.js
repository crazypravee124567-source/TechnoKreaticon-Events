// One responsive composition for the WebGL scene and its lightweight HTML fallback.
// Positions are centres in normalised stage coordinates. Width is relative to the stage.
export const tiles = [
  { name: 'stage', x: 0.523, y: 0.102, w: 0.116, angle: -7, z: -130 },
  { name: 'vr', x: 0.939, y: 0.152, w: 0.135, angle: 9, z: -40 },
  { name: 'robotics', x: 0.423, y: 0.927, w: 0.124, angle: 7, z: -65 },
  { name: 'design', x: 1.005, y: 0.59, w: 0.105, angle: -9, z: -200 },
  { name: 'hackathon', x: 0.004, y: 0.067, w: 0.079, angle: -12, z: -240 },
]

export const mobileTiles = [
  { name: 'stage', x: 0.086, y: 0.768, w: 0.246, angle: -10, z: -80 },
  { name: 'vr', x: 0.953, y: 0.58, w: 0.253, angle: 8, z: -30 },
  { name: 'design', x: 0.006, y: 0.968, w: 0.28, angle: 8, z: -120 },
]

export function tileLayout(width) {
  if (width <= 740) return mobileTiles
  if (width >= 1090) return tiles
  return [{ ...tiles[0], x: 0.573, y: 0.085, w: 0.105 }, ...tiles.slice(1)]
}

export function subjectBox(width, height, chapter) {
  const small = width <= 740
  const side = small ? Math.min(width * 0.91, height * 0.462) : Math.min(width * 0.512, height * 0.963)
  if (chapter === 0) return {
    width: side, height: side, x: small ? width * 0.609 : width * 0.817,
    y: height - side * 0.5 + 2,
  }
  return {
    width: small ? width * 0.82 : width * 0.372,
    height: small ? height * 0.33 : height * 0.66,
    x: width * (small ? 0.5 : 0.789), y: height * (small ? 0.795 : 0.5),
  }
}
