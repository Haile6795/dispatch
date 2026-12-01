import React from 'react';
import styles from './FleetSection.module.css';
import Button from './Button';

const PROGRAMS = [
  {
    title: '1000-hour and scheduled service',
    text: 'Oil, filters, grease and inspections on a calendar, done at your yard or job site.',
  },
  {
    title: 'DOT and annual inspections',
    text: 'Inspection prep and repairs so your units stay compliant and on the road.',
  },
  {
    title: 'Multi-truck fleet contracts',
    text: 'One point of contact and priority scheduling for fleets and construction crews.',
  },
  {
    title: 'On-site yard service',
    text: 'Technicians come to your lot, so no truck leaves for the shop.',
  },
];

export default function FleetSection({ client, onRequest }) {
  return (
    <section className={styles.section} id="fleet" aria-labelledby="fleet-title">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h2 className={styles.title} id="fleet-title">
            Fleet accounts and preventative maintenance
          </h2>
          <p className={styles.lead}>
            Running trucks, trailers or equipment for a living? Schedule service around your work instead of
            reacting to breakdowns. {client.businessName} sets up recurring maintenance and on-site fleet contracts.
          </p>
          <div className={styles.actions}>
            <Button size="lg" onClick={onRequest}>
              Request a fleet account
            </Button>
            <Button href={`tel:${client.phoneRaw}`} variant="ghost" size="lg">
              Call {client.phoneDisplay}
            </Button>
          </div>
        </div>

        <ul className={styles.programs}>
          {PROGRAMS.map((program) => (
            <li key={program.title} className={styles.program}>
              <h3 className={styles.programTitle}>{program.title}</h3>
              <p className={styles.programText}>{program.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
