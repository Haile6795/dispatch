import React from 'react';
import { Link } from 'react-router-dom';
import styles from './NotFound.module.css';
import clientsConfig from '../data/clientsConfig';

export default function NotFound({ slug }) {
  return (
    <main className={styles.page}>
      <div className={styles.box}>
        <h1 className={styles.title}>No preview found for “{slug}”</h1>
        <p className={styles.text}>
          Add a client with that slug to <code>src/data/clientsConfig.js</code>, or open one of the existing
          previews:
        </p>
        <ul className={styles.list}>
          {clientsConfig.map((client) => (
            <li key={client.slug}>
              <Link className={styles.link} to={`/${client.slug}`}>
                <span>{client.businessName}</span>
                <span className={styles.slug}>/{client.slug}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
