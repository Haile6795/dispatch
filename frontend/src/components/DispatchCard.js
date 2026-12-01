import React, { useMemo, useState } from 'react';
import styles from './DispatchCard.module.css';
import Button from './Button';
import Field from './Field';
import useGeolocation from '../hooks/useGeolocation';
import { sendDispatch } from '../utils/api';
import { accuracyLevel, buildMapsLink, digitsOnly, formatCoord, metersToFeet } from '../utils/format';
import { BREAKDOWN_ISSUES, EQUIPMENT_TYPES, URGENCY_OPTIONS } from '../data/formOptions';

const EMPTY_FORM = { name: '', phone: '', equipment: '', issue: '', notes: '' };

export default function DispatchCard({ client }) {
  const geo = useGeolocation();
  const [form, setForm] = useState(EMPTY_FORM);
  const [urgency, setUrgency] = useState('emergency');
  const [manualLocation, setManualLocation] = useState('');
  const [showManual, setShowManual] = useState(false);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [submitError, setSubmitError] = useState('');

  const coords = geo.coords;
  const gpsLink = coords ? buildMapsLink(coords.lat, coords.lng) : '';
  const level = coords ? accuracyLevel(coords.accuracy) : null;
  const lowAccuracy = Boolean(coords) && coords.accuracy > 200;
  const manualOpen =
    showManual || lowAccuracy || ['denied', 'error', 'unsupported'].includes(geo.status);

  const urgencyLabel = URGENCY_OPTIONS.find((option) => option.value === urgency).label;

  const smsHref = useMemo(() => {
    const lines = [
      `Roadside request for ${client.businessName}`,
      `Urgency: ${urgencyLabel}`,
      form.name.trim() ? `Name: ${form.name.trim()}` : null,
      form.phone.trim() ? `Callback: ${form.phone.trim()}` : null,
      form.equipment ? `Equipment: ${form.equipment}` : null,
      form.issue ? `Issue: ${form.issue}` : null,
      form.notes.trim() ? `Notes: ${form.notes.trim()}` : null,
      gpsLink ? `GPS: ${gpsLink}` : null,
      manualLocation.trim() ? `Location: ${manualLocation.trim()}` : null,
    ].filter(Boolean);
    return `sms:${client.phoneRaw}?body=${encodeURIComponent(lines.join('\n'))}`;
  }, [client, urgencyLabel, form, gpsLink, manualLocation]);

  const setField = (key) => (event) => {
    const value = event.target.value;
    setForm((previous) => ({ ...previous, [key]: value }));
    if (errors[key]) setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter the driver or caller name.';
    if (digitsOnly(form.phone).length < 10) next.phone = 'Enter a callback number with area code.';
    if (!form.equipment) next.equipment = 'Choose the equipment type.';
    if (!form.issue) next.issue = 'Choose the breakdown issue.';
    if (!coords && manualLocation.trim().length < 3) {
      next.location = 'Share your GPS location, or type your highway and mile marker.';
    }
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === 'sending') return;

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      if (found.location && !coords) setShowManual(true);
      return;
    }

    setStatus('sending');
    setSubmitError('');
    try {
      await sendDispatch({
        ownerEmail: client.ownerEmail,
        businessName: client.businessName,
        clientSlug: client.slug,
        driverName: form.name.trim(),
        callbackPhone: form.phone.trim(),
        equipmentType: form.equipment,
        issue: form.issue,
        notes: form.notes.trim(),
        urgency,
        location: coords
          ? { lat: coords.lat, lng: coords.lng, accuracy: coords.accuracy, mapsLink: gpsLink }
          : null,
        manualLocation: manualLocation.trim(),
      });
      setStatus('sent');
    } catch (error) {
      setSubmitError(error.message);
      setStatus('error');
    }
  };

  const startOver = () => {
    setForm(EMPTY_FORM);
    setManualLocation('');
    setShowManual(false);
    setErrors({});
    setSubmitError('');
    setUrgency('emergency');
    geo.reset();
    setStatus('idle');
  };

  if (status === 'sent') {
    return (
      <div className={styles.card}>
        <div className={styles.sent} role="status">
          <span className={styles.sentIcon} aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
              <path d="M5 13.5l5.5 5.5L21 7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h2 className={styles.sentTitle}>Dispatch sent to {client.businessName}</h2>
          <p className={styles.sentText}>
            Your location and details were emailed to the shop. Keep your phone on and stay clear of traffic. For
            the fastest answer, call now.
          </p>
          <div className={styles.sentActions}>
            <Button href={`tel:${client.phoneRaw}`} block>
              Call {client.phoneDisplay}
            </Button>
            {gpsLink ? (
              <Button href={gpsLink} variant="ghost" block target="_blank" rel="noopener noreferrer">
                View my pin in Google Maps
              </Button>
            ) : null}
            <Button variant="quiet" onClick={startOver}>
              Send another request
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form className={styles.card} onSubmit={handleSubmit} noValidate aria-label="Roadside dispatch request">
      <div className={styles.head}>
        <h2 className={styles.title}>1-tap roadside dispatch</h2>
        <p className={styles.sub}>Share your location and the problem. The shop gets it by email right away.</p>
      </div>

      <div className={styles.gps}>
        <Button
          size="lg"
          block
          onClick={geo.request}
          disabled={geo.status === 'locating'}
          aria-describedby="gps-readout"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="2" />
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2" />
          </svg>
          {geo.status === 'locating'
            ? coords
              ? 'Improving accuracy…'
              : 'Finding your location…'
            : coords
            ? 'Refresh my GPS location'
            : 'Grab My Exact Highway GPS Location'}
        </Button>

        <div id="gps-readout" aria-live="polite">
          {coords ? (
            <div className={styles.readout}>
              <dl className={styles.coords}>
                <div>
                  <dt>Latitude</dt>
                  <dd>{formatCoord(coords.lat)}</dd>
                </div>
                <div>
                  <dt>Longitude</dt>
                  <dd>{formatCoord(coords.lng)}</dd>
                </div>
                <div>
                  <dt>Accuracy</dt>
                  <dd>about {metersToFeet(coords.accuracy)} ft</dd>
                </div>
              </dl>
              <p className={`${styles.level} ${styles[level.key]}`}>
                <strong>{geo.status === 'locating' ? 'Improving accuracy… ' : ''}{level.label}</strong>
                <span>{level.note}</span>
              </p>
              <a className={styles.pin} href={gpsLink} target="_blank" rel="noopener noreferrer">
                Open my pin in Google Maps
              </a>
            </div>
          ) : null}
          {geo.error ? (
            <p className={styles.gpsError} role="alert">
              {geo.error}
            </p>
          ) : null}
        </div>

        {!manualOpen ? (
          <button type="button" className={styles.linkBtn} onClick={() => setShowManual(true)}>
            No signal or GPS blocked? Type your highway and mile marker
          </button>
        ) : (
          <div className={styles.manual}>
            <Field
              id="dispatch-manual"
              label="Highway and nearest mile marker"
              hint={
                lowAccuracy
                  ? 'Recommended: add the highway, mile marker or nearest address so the shop can confirm your spot.'
                  : coords
                  ? 'Optional. Adds detail beside your GPS pin.'
                  : 'Example: I-35 northbound near mile marker 187'
              }
              error={errors.location}
            >
              <input
                id="dispatch-manual"
                type="text"
                value={manualLocation}
                onChange={(event) => {
                  setManualLocation(event.target.value);
                  if (errors.location) setErrors((previous) => ({ ...previous, location: undefined }));
                }}
                placeholder="Highway, direction, mile marker or exit"
                aria-invalid={Boolean(errors.location)}
                aria-describedby={errors.location ? 'dispatch-manual-error' : undefined}
                autoComplete="off"
              />
            </Field>
          </div>
        )}
        {!manualOpen && errors.location ? (
          <p className={styles.gpsError} role="alert">
            {errors.location}
          </p>
        ) : null}
      </div>

      <div className={styles.grid}>
        <Field id="dispatch-name" label="Driver or caller name" error={errors.name}>
          <input
            id="dispatch-name"
            type="text"
            value={form.name}
            onChange={setField('name')}
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'dispatch-name-error' : undefined}
          />
        </Field>
        <Field id="dispatch-phone" label="Callback phone" error={errors.phone}>
          <input
            id="dispatch-phone"
            type="tel"
            inputMode="tel"
            value={form.phone}
            onChange={setField('phone')}
            autoComplete="tel"
            placeholder="(555) 555-5555"
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? 'dispatch-phone-error' : undefined}
          />
        </Field>
        <Field id="dispatch-equipment" label="Equipment type" error={errors.equipment}>
          <select
            id="dispatch-equipment"
            value={form.equipment}
            onChange={setField('equipment')}
            required
            aria-invalid={Boolean(errors.equipment)}
            aria-describedby={errors.equipment ? 'dispatch-equipment-error' : undefined}
          >
            <option value="" disabled>
              Select equipment
            </option>
            {EQUIPMENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </Field>
        <Field id="dispatch-issue" label="Breakdown issue" error={errors.issue}>
          <select
            id="dispatch-issue"
            value={form.issue}
            onChange={setField('issue')}
            required
            aria-invalid={Boolean(errors.issue)}
            aria-describedby={errors.issue ? 'dispatch-issue-error' : undefined}
          >
            <option value="" disabled>
              Select the problem
            </option>
            {BREAKDOWN_ISSUES.map((issue) => (
              <option key={issue} value={issue}>
                {issue}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field id="dispatch-notes" label="Anything else the technician should know (optional)">
        <textarea
          id="dispatch-notes"
          value={form.notes}
          onChange={setField('notes')}
          maxLength={600}
          placeholder="Warning lights, noises, load on board, gate codes, shoulder or lot…"
        />
      </Field>

      <fieldset className={styles.urgency}>
        <legend className={styles.legend}>How urgent is it?</legend>
        <div className={styles.toggle} role="radiogroup" aria-label="Urgency">
          {URGENCY_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={urgency === option.value}
              className={`${styles.toggleBtn} ${urgency === option.value ? styles.toggleOn : ''} ${
                option.value === 'emergency' ? styles.toggleEmergency : ''
              }`}
              onClick={() => setUrgency(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </fieldset>

      {status === 'error' ? (
        <p className={styles.submitError} role="alert">
          {submitError} You can also call {client.phoneDisplay} or use the text message button below.
        </p>
      ) : null}

      <div className={styles.submitRow}>
        <Button type="submit" size="lg" block disabled={status === 'sending'}>
          {status === 'sending' ? 'Sending dispatch…' : `Send dispatch to ${client.businessName}`}
        </Button>
        <Button href={smsHref} variant="ghost" block>
          Send via SMS app
        </Button>
      </div>
    </form>
  );
}
