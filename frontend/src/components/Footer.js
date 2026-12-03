import React from 'react';
import styles from './Footer.module.css';
import Button from './Button';
import { PROVIDER } from '../data/provider';

export default function Footer({ client }) {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.cta}>
          <h2 className={styles.title}>Truck down? Call now.</h2>
          <p className={styles.text}>
            {client.businessName} serves {client.primaryCity} and the surrounding corridor.
          </p>
          <div className={styles.actions}>
            <Button href={`tel:${client.phoneRaw}`} size="lg">
              Call {client.phoneDisplay}
            </Button>
            <Button href={`sms:${client.phoneRaw}`} variant="ghost" size="lg">
              Text the shop
            </Button>
          </div>
        </div>

        {client.facebookUrl ? (
          <a className={styles.social} href={client.facebookUrl} target="_blank" rel="noopener noreferrer">
            Follow {client.businessName} on Facebook
          </a>
        ) : null}

        <ul className={styles.highlights}>
          {client.highlights.map((item) => (
            <li key={item.title}>{item.title}</li>
          ))}
        </ul>

        <p className={styles.legal}>
          © {new Date().getFullYear()} {client.legalName || client.businessName}. Live interactive preview by{' '}
          <a className={styles.providerLink} href={PROVIDER.url} target="_blank" rel="noopener noreferrer">
            {PROVIDER.name}
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
