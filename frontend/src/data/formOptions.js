export const EQUIPMENT_TYPES = [
  'Semi-Truck / Tractor',
  'Trailer / Reefer',
  'Construction / Skid Steer',
  'Agricultural Equipment',
  'Fleet Vehicle',
];

export const BREAKDOWN_ISSUES = [
  'No-Start / Electrical',
  'Air Brakes / Wheel Seal',
  'Hydraulics / Hose',
  'Engine Diagnostics / Derate',
  'Tire / Roadside Emergency',
  "I don't know the problem",
];

export const URGENCY_OPTIONS = [
  { value: 'emergency', label: 'Emergency: stuck now' },
  { value: 'standard', label: 'Can wait a few hours' },
];

export const FLEET_SIZES = ['1 to 5 units', '6 to 15 units', '16 to 50 units', '50+ units'];

export const FLEET_SERVICE_NEEDS = [
  '1000-hour / scheduled preventative service',
  'DOT / annual inspections',
  'Multi-truck fleet contract',
  'On-site yard service',
  'Construction or ag equipment service',
  'Other (describe in notes)',
];
