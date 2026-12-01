function normalizeHex(hex) {
  let value = String(hex || '').replace('#', '').trim();
  if (value.length === 3) {
    value = value
      .split('')
      .map((c) => c + c)
      .join('');
  }
  return /^[0-9a-fA-F]{6}$/.test(value) ? value : 'F59E0B';
}

export function accentVars(hex) {
  const value = normalizeHex(hex);
  const n = parseInt(value, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return {
    '--accent': `#${value.toUpperCase()}`,
    '--accent-rgb': `${r}, ${g}, ${b}`,
    '--accent-ink': luminance > 0.5 ? '#0A0A0A' : '#FFFFFF',
  };
}
