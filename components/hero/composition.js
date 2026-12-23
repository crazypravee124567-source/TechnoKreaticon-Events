// One responsive composition for the WebGL scene and its lightweight HTML fallback.
// Positions are centres in normalised stage coordinates. Width is relative to the stage.
export const tiles = []

export const mobileTiles = []

export function tileLayout() {
  return []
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
