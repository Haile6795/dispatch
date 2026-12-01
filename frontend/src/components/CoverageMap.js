import React, { useState } from 'react';
import styles from './CoverageMap.module.css';

export default function CoverageMap({ client }) {
  const [active, setActive] = useState(null);

  const query = active || client.mapEmbedQuery;
  const zoom = active ? 11 : 9;
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}&output=embed`;

  return (
    <section className={styles.section} id="coverage" aria-labelledby="coverage-title">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h2 className={styles.title} id="coverage-title">
            Service corridor and coverage
          </h2>
          <p className={styles.corridor}>{client.corridorLabel}</p>
          <p className={styles.lead}>
            Tap a city to see it on the map. Outside these areas? Call {client.phoneDisplay} and ask about your
            location.
          </p>

          <div className={styles.pills} role="group" aria-label="Service areas">
            <button
              type="button"
              className={`${styles.pill} ${active === null ? styles.pillOn : ''}`}
              aria-pressed={active === null}
              onClick={() => setActive(null)}
            >
              Full corridor
            </button>
            {client.serviceAreas.map((area) => (
              <button
                key={area}
                type="button"
                className={`${styles.pill} ${active === area ? styles.pillOn : ''}`}
                aria-pressed={active === area}
                onClick={() => setActive(area)}
              >
                {area}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.mapWrap}>
          <iframe
            key={src}
            className={styles.map}
            title={`Map of ${query}`}
            src={src}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <p className={styles.caption}>Showing {active || client.corridorLabel.split('•')[0].trim()}</p>
        </div>
      </div>
    </section>
  );
}
