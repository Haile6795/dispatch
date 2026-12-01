import React from 'react';
import styles from './ServicesGrid.module.css';

export default function ServicesGrid({ client }) {
  return (
    <section className={styles.section} id="services" aria-labelledby="services-title">
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 className={styles.title} id="services-title">
            Heavy truck and equipment service, done where it broke down
          </h2>
          <p className={styles.lead}>
            {client.businessName} brings the shop to your truck, trailer or machine. No tow, no waiting on a bay.
          </p>
        </div>

        <ul className={styles.grid}>
          {client.services.map((service) => (
            <li key={service.title} className={styles.item}>
              <span className={styles.tag}>{service.tag}</span>
              <h3 className={styles.itemTitle}>{service.title}</h3>
              <p className={styles.itemText}>{service.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
