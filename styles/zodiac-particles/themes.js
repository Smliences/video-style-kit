// Smliences/video-style-kit — Zodiac starlight palettes (sRGB)
function palette(name, blue, deep, ice, metal, fire, sky, haze) {
  return Object.freeze({
    name,
    blue,
    deep,
    ice,
    metal,
    fire,
    sky: Object.freeze(sky),
    haze: Object.freeze(haze),
  });
}

export const ZODIAC_THEMES = Object.freeze({
  a: palette('星云青蓝 × 鎏金', '#40cafa', '#1763cf', '#c1f7ff', '#ffad43', '#ffe8ac', [6, 23, 47], [12, 69, 109]),
  b: palette('绯红玫瑰 × 碎钻白', '#ff426d', '#b71050', '#ffc5c5', '#c1d8ff', '#ffffff', [35, 7, 23], [112, 14, 45]),
  c: palette('深邃紫罗兰 × 琥珀金', '#a07aff', '#4824d3', '#f5cdff', '#ff8724', '#ffdb85', [21, 9, 43], [57, 23, 125]),
});

/** Resolve a case-insensitive theme ID to an immutable sRGB palette. */
export function getZodiacTheme(id = 'a') {
  const key = String(id).toLowerCase();
  if (!Object.hasOwn(ZODIAC_THEMES, key)) throw new RangeError('Unknown zodiac theme: ' + id);
  return ZODIAC_THEMES[key];
}
