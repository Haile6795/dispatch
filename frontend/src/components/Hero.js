import React from 'react';
import styles from './Hero.module.css';
import Button from './Button';
import DispatchCard from './DispatchCard';

export default function Hero({ client }) {
  const { rating, hours } = client;

  return (
    <section className={styles.hero} id="top">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.corridor}>
            <span className={styles.pulse} aria-hidden="true" />
            {client.corridorLabel}
          </p>
          <h1 className={styles.headline}>Broken down on the highway? Drop your pin and we roll.</h1>
          <p className={styles.tagline}>{client.tagline}</p>

          <div className={styles.cta}>
            <Button href={`tel:${client.phoneRaw}`} size="lg" className={styles.callBtn}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
              Tap to call {client.phoneDisplay}
            </Button>
            <Button href="#dispatch" variant="ghost" size="lg" className={styles.dispatchBtn}>
              Send my GPS location
            </Button>
          </div>

          {rating || hours ? (
            <div className={styles.trust}>
              {rating ? (
                <a className={styles.rating} href="#reviews" aria-label={`Rated ${rating.score} out of 5 on ${rating.source}`}>
                  <span className={styles.stars} aria-hidden="true">
                    ★★★★★
                  </span>
                  <span>
                    {rating.score} on {rating.source}
                  </span>
                </a>
              ) : null}
              {rating && hours ? <span className={styles.sep} aria-hidden="true" /> : null}
              {hours ? <span className={styles.hours}>{hours}</span> : null}
            </div>
          ) : null}

          <ul className={styles.highlights}>
            {client.highlights.map((item) => (
              <li key={item.title} className={styles.highlight}>
                <span className={styles.hTitle}>{item.title}</span>
                <span className={styles.hDetail}>{item.detail}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.card} id="dispatch">
          <DispatchCard client={client} />
        </div>
      </div>
    </section>
  );
}
