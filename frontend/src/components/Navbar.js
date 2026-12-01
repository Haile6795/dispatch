import React, { useState } from 'react';
import styles from './Navbar.module.css';
import Button from './Button';
import { initialsFor } from '../utils/format';

const LINKS = [
  { href: '#dispatch', label: 'Roadside dispatch' },
  { href: '#services', label: 'Services' },
  { href: '#coverage', label: 'Coverage' },
  { href: '#fleet', label: 'Fleet accounts' },
];

export default function Navbar({ client }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <header className={styles.nav}>
      <div className={styles.inner}>
        <a className={styles.brand} href="#top" onClick={close}>
          <span className={styles.mark} aria-hidden="true">
            {client.monogram || initialsFor(client.businessName)}
          </span>
          <span className={styles.name}>{client.businessName}</span>
        </a>

        <nav className={styles.links} aria-label="Primary">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className={styles.link}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className={styles.actions}>
          <Button href={`tel:${client.phoneRaw}`} size="sm" className={styles.call}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            <span className={styles.callText}>{client.phoneDisplay}</span>
          </Button>
          <button
            type="button"
            className={styles.burger}
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            <span className={`${styles.bar} ${menuOpen ? styles.barTop : ''}`} />
            <span className={`${styles.bar} ${menuOpen ? styles.barBottom : ''}`} />
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav id="mobile-menu" className={styles.menu} aria-label="Mobile">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className={styles.menuLink} onClick={close}>
              {link.label}
            </a>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
