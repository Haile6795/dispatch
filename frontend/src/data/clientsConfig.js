/*
 * CLIENT REGISTRY
 * ---------------------------------------------------------------------------
 * To add a new prospect, copy one object below, paste it into the array, and
 * change the values. Their preview is live at /<slug> immediately.
 *
 * Fields
 *   slug           URL segment, lowercase with dashes (e.g. "dsd-repair")
 *   businessName   Shown in the navbar, hero, banner and every email
 *   tagline        One-line description under the hero headline
 *   phoneDisplay   Human-readable number shown on buttons
 *   phoneRaw       E.164 number used in tel: and sms: links (+1XXXXXXXXXX)
 *   ownerEmail     Where every dispatch and fleet inquiry is delivered
 *   primaryCity    Home base city
 *   corridorLabel  Short description of the coverage corridor
 *   serviceAreas   Cities and counties shown as interactive map pills
 *   mapEmbedQuery  Google Maps search text that centers the coverage map
 *   accentColor    Hex color used for buttons, highlights and the logo mark
 *   services       Array of { title, description, tag }
 *   highlights     Array of { title, detail } shown in the hero and footer
 *
 * Optional fields
 *   legalName      Registered business name shown in the footer
 *   monogram       Letters in the navbar badge when there is no logo image
 *   logo           Path to a logo in public/, e.g. "/logos/dsd-logo.png"
 *   hideNameWithLogo  true if the logo image already contains the business name
 *   logoOnPlate    true to place a dark logo on a light plate so it stays visible
 *   hours          Short hours label, e.g. "Open 24 hours"
 *   facebookUrl    Link shown in the footer
 *   about          Short paragraph shown beside the reviews
 *   rating         { score, count, source } shown in the hero and reviews
 *   reviews        Array of { author, source, text } (section hides if absent)
 */

const clientsConfig = [
  {
    slug: 'dsd-repair',
    businessName: 'DSD Mobile Diesel Repair',
    legalName: 'DSD Repair LLC',
    monogram: 'DSD',
    logo: '/logos/dsd-logo.png',
    hideNameWithLogo: false,
    logoOnPlate: false,
    hours: 'Open 24 hours',
    facebookUrl: 'https://www.facebook.com/profile.php?id=61571901512073',
    tagline: '24/7 Mobile Heavy Truck, Trailer, Agricultural & Construction Equipment Repair',
    phoneDisplay: '(512) 887-2186',
    phoneRaw: '+15128872186',
    ownerEmail: 'haileplus12@gmail.com',
    primaryCity: 'New Braunfels, TX',
    corridorLabel: 'I-35 Corridor • New Braunfels to San Antonio & Austin County',
    serviceAreas: [
      'New Braunfels, TX',
      'San Antonio, TX',
      'Kyle, TX',
      'Buda, TX',
      'Canyon Lake, TX',
      'Austin County, TX',
    ],
    mapEmbedQuery: 'I-35 New Braunfels, TX',
    accentColor: '#EAB308',
    services: [
      {
        title: 'Engine diagnostics and derate repair',
        description:
          'Scan-tool diagnostics for fault codes, DPF, DEF and EGR problems, and derates cleared on site so the truck keeps earning.',
        tag: 'Diagnostics',
      },
      {
        title: 'Air brakes and wheel-end service',
        description:
          'Brake chambers, slack adjusters, air leaks, wheel seals and hub work, handled where the truck is parked.',
        tag: 'Brakes',
      },
      {
        title: 'Electrical and no-start repair',
        description:
          'Batteries, alternators, starters, wiring faults and parasitic draws traced and fixed without a tow.',
        tag: 'Electrical',
      },
      {
        title: 'Hydraulics and hose replacement',
        description:
          'Mobile hose replacement plus pump and cylinder troubleshooting for loaders, skid steers and dump trailers.',
        tag: 'Hydraulics',
      },
      {
        title: 'Trailer, tire and reefer calls',
        description:
          'Lights, landing gear, suspension and roadside tire emergencies, plus reefer unit troubleshooting.',
        tag: 'Trailer',
      },
      {
        title: 'Agricultural and construction equipment',
        description:
          'Tractors, excavators and skid steers serviced in the field or at the job site, so equipment stays off the lowboy.',
        tag: 'Off-road',
      },
    ],
    highlights: [
      { title: '24/7 Emergency Response', detail: 'Day, night and weekends' },
      { title: 'Heavy Truck & Trailer', detail: 'Tractors, trailers and fleet units' },
      { title: 'Ag & Construction Equipment', detail: 'Field and job-site repair' },
      { title: 'Fleet Maintenance & Emergency Calls', detail: 'Scheduled service or urgent call-outs' },
    ],
    about:
      'A mobile repair solution for heavy trucks, trailers, agricultural and construction equipment, available for fleet maintenance and emergency repair calls. The goal is simple: get you back up and running.',
    rating: { score: '5.0', count: 2, source: 'Google' },
    reviews: [
      {
        author: 'Ricky D.',
        source: 'Google review',
        text: 'He had my driver back on the road in no time. I was very satisfied with his service and price.',
      },
      {
        author: 'Joseph L.',
        source: 'Google review, Local Guide',
        text: 'Steve is great tech and handled my equipment issue with no problem. Will be calling him again.',
      },
    ],
  },
  {
    slug: 'sample-fleet-diesel',
    businessName: 'Red Plains Mobile Diesel',
    tagline: 'Fast Mobile Diesel Repair and Fleet Maintenance Across the Oklahoma City Metro',
    phoneDisplay: '(405) 555-0142',
    phoneRaw: '+14055550142',
    ownerEmail: 'owner@example.com',
    primaryCity: 'Oklahoma City, OK',
    corridorLabel: 'I-40 & I-35 Corridor • Oklahoma City Metro',
    serviceAreas: [
      'Oklahoma City, OK',
      'Edmond, OK',
      'Norman, OK',
      'Moore, OK',
      'El Reno, OK',
      'Shawnee, OK',
    ],
    mapEmbedQuery: 'I-40 Oklahoma City, OK',
    accentColor: '#38BDF8',
    services: [
      {
        title: 'Roadside breakdown response',
        description:
          'A mobile technician meets you at the shoulder, diagnoses the failure and repairs it on the spot whenever parts allow.',
        tag: 'Emergency',
      },
      {
        title: 'Preventative maintenance programs',
        description:
          'Oil, filters, grease and inspection intervals scheduled at your yard so trucks are serviced before they fail.',
        tag: 'Fleet',
      },
      {
        title: 'DOT and annual inspections',
        description:
          'Annual inspection prep and repairs that keep your trucks compliant and out of the shop.',
        tag: 'Compliance',
      },
      {
        title: 'Brake and suspension repair',
        description:
          'Air brake service, spring and bushing replacement, and alignment-related wear diagnosed in your lot.',
        tag: 'Brakes',
      },
      {
        title: 'Reefer and trailer repair',
        description:
          'Refrigeration unit diagnostics, lighting, doors and landing gear for dry vans and reefers.',
        tag: 'Trailer',
      },
      {
        title: 'Hydraulic and PTO systems',
        description:
          'Hose, pump and valve repairs for dump bodies, cranes, liftgates and PTO-driven equipment.',
        tag: 'Hydraulics',
      },
    ],
    highlights: [
      { title: '24/7 Emergency Response', detail: 'Call or send your GPS pin' },
      { title: 'Fleet Maintenance Contracts', detail: 'Scheduled at your yard' },
      { title: 'Heavy Truck & Trailer', detail: 'Tractors, dumps and reefers' },
    ],
  },
];

export const DEFAULT_CLIENT_SLUG = 'dsd-repair';

export function getClientBySlug(slug) {
  const wanted = slug ? String(slug).toLowerCase() : DEFAULT_CLIENT_SLUG;
  return clientsConfig.find((client) => client.slug === wanted) || null;
}

export default clientsConfig;
