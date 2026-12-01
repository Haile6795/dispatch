export const digitsOnly = (value) => String(value || '').replace(/\D/g, '');

export const buildMapsLink = (lat, lng) =>
  `https://www.google.com/maps?q=${Number(lat).toFixed(6)},${Number(lng).toFixed(6)}`;

export const metersToFeet = (meters) => Math.round(Number(meters) * 3.28084);

export const formatCoord = (value) => Number(value).toFixed(5);

export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());

export function initialsFor(businessName) {
  const words = String(businessName || '')
    .replace(/\b(LLC|INC|CO|CORP|LTD)\.?$/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return 'D';
  return words
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

export function accuracyLevel(meters) {
  const m = Number(meters);
  if (m <= 50) {
    return { key: 'precise', label: 'Precise GPS fix', note: 'Strong signal. The technician can navigate straight to you.' };
  }
  if (m <= 200) {
    return { key: 'good', label: 'Good GPS fix', note: 'Close enough to find you. Add a mile marker if you can.' };
  }
  if (m <= 1000) {
    return {
      key: 'approximate',
      label: 'Approximate location',
      note: 'This device is likely using Wi-Fi or cell data instead of GPS. Add your highway and mile marker so the shop can confirm.',
    };
  }
  return {
    key: 'rough',
    label: 'Rough location only',
    note: 'This looks like a computer with no GPS chip, so the pin may be miles off. Add your highway and mile marker, or send from your phone for an exact fix.',
  };
}
