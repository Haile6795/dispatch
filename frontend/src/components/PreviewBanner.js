import React, { useState } from 'react';
import styles from './PreviewBanner.module.css';
import Modal from './Modal';
import Button from './Button';
import { PROVIDER } from '../data/provider';

const INCLUDED = [
  {
    title: 'Your own domain with SSL',
    detail: 'Your site goes live on your business name, secured and ready to share on trucks, invoices and Google.',
  },
  {
    title: 'Dispatch straight to your inbox',
    detail: 'GPS dispatch requests and fleet inquiries are emailed to you with a tap-to-call button and a map pin.',
  },
  {
    title: 'Your brand, services and coverage',
    detail: 'Your colors, phone number, service list and the cities you cover, set up exactly as you work.',
  },
  {
    title: 'Built for phones in the cab',
    detail: 'Tap-to-call and tap-to-text everywhere, fast on a weak signal, easy to use with gloves on.',
  },
  {
    title: 'Hosting and updates handled',
    detail: 'Hider Technology keeps it online and updates your services, areas and contact details when they change.',
  },
];

export default function PreviewBanner({ businessName }) {
  const [visible, setVisible] = useState(true);
  const [open, setOpen] = useState(false);

  if (!visible) return null;

  return (
    <>
      <div className={styles.bar} role="region" aria-label="Preview notice">
        <div className={styles.inner}>
          <span className={styles.dot} aria-hidden="true" />
          <p className={styles.text}>
            Live Interactive Preview built for <strong>{businessName}</strong> by{' '}
            <a className={styles.link} href={PROVIDER.url} target="_blank" rel="noopener noreferrer">
              {PROVIDER.name}
            </a>
          </p>
          <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
            What’s included
          </Button>
          <button
            type="button"
            className={styles.dismiss}
            onClick={() => setVisible(false)}
            aria-label="Hide preview bar"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="What you get when you activate"
        subtitle={`This preview is fully working. Here is what changes when ${businessName} goes live on its own domain.`}
        size="lg"
      >
        <ul className={styles.list}>
          {INCLUDED.map((item) => (
            <li key={item.title} className={styles.item}>
              <span className={styles.check} aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2.5 7.5l3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <div>
                <h3 className={styles.itemTitle}>{item.title}</h3>
                <p className={styles.itemDetail}>{item.detail}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className={styles.actions}>
          <Button onClick={() => setOpen(false)}>Keep exploring the preview</Button>
        </div>
      </Modal>
    </>
  );
}
