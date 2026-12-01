import React from 'react';
import styles from './Reviews.module.css';

export default function Reviews({ client }) {
  const { reviews, rating, about } = client;
  if (!reviews || !reviews.length) return null;

  return (
    <section className={styles.section} id="reviews" aria-labelledby="reviews-title">
      <div className={styles.inner}>
        <div className={styles.summary}>
          <h2 className={styles.title} id="reviews-title">
            Trusted when the truck is down
          </h2>
          {rating ? (
            <div className={styles.score}>
              <span className={styles.big}>{rating.score}</span>
              <div>
                <span className={styles.stars} aria-hidden="true">
                  ★★★★★
                </span>
                <p className={styles.count}>
                  {rating.count} {rating.source} reviews
                </p>
              </div>
            </div>
          ) : null}
          {about ? <p className={styles.about}>{about}</p> : null}
        </div>

        <ul className={styles.list}>
          {reviews.map((review) => (
            <li key={review.author} className={styles.card}>
              <p className={styles.quote}>“{review.text}”</p>
              <p className={styles.by}>
                <strong>{review.author}</strong>
                <span>{review.source}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
