import React, { useState } from 'react';
import styles from './FleetModal.module.css';
import Modal from './Modal';
import Button from './Button';
import Field from './Field';
import { sendFleetInquiry } from '../utils/api';
import { digitsOnly, isEmail } from '../utils/format';
import { FLEET_SERVICE_NEEDS, FLEET_SIZES } from '../data/formOptions';

const EMPTY = {
  companyName: '',
  contactName: '',
  contactPhone: '',
  contactEmail: '',
  fleetSize: '',
  yardLocation: '',
  notes: '',
};

export default function FleetModal({ client, open, onClose }) {
  const [form, setForm] = useState(EMPTY);
  const [needs, setNeeds] = useState([]);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [submitError, setSubmitError] = useState('');

  const setField = (key) => (event) => {
    const value = event.target.value;
    setForm((previous) => ({ ...previous, [key]: value }));
    if (errors[key]) setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const toggleNeed = (need) => {
    setNeeds((previous) => (previous.includes(need) ? previous.filter((n) => n !== need) : [...previous, need]));
    if (errors.needs) setErrors((previous) => ({ ...previous, needs: undefined }));
  };

  const handleClose = () => {
    onClose();
    if (status === 'sent') {
      setForm(EMPTY);
      setNeeds([]);
      setStatus('idle');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === 'sending') return;

    const found = {};
    if (form.companyName.trim().length < 2) found.companyName = 'Enter your company name.';
    if (form.contactName.trim().length < 2) found.contactName = 'Enter the contact name.';
    if (digitsOnly(form.contactPhone).length < 10) found.contactPhone = 'Enter a phone number with area code.';
    if (!isEmail(form.contactEmail)) found.contactEmail = 'Enter a valid email address.';
    if (!needs.length) found.needs = 'Choose at least one service.';
    setErrors(found);
    if (Object.keys(found).length) return;

    setStatus('sending');
    setSubmitError('');
    try {
      await sendFleetInquiry({
        ownerEmail: client.ownerEmail,
        businessName: client.businessName,
        clientSlug: client.slug,
        companyName: form.companyName.trim(),
        contactName: form.contactName.trim(),
        contactPhone: form.contactPhone.trim(),
        contactEmail: form.contactEmail.trim(),
        fleetSize: form.fleetSize,
        serviceNeeds: needs,
        yardLocation: form.yardLocation.trim(),
        notes: form.notes.trim(),
      });
      setStatus('sent');
    } catch (error) {
      setSubmitError(error.message);
      setStatus('error');
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Request a fleet account"
      subtitle={`Tell ${client.businessName} about your fleet and the service you need. They will contact you to set up a schedule.`}
      size="lg"
    >
      {status === 'sent' ? (
        <div className={styles.sent} role="status">
          <h3 className={styles.sentTitle}>Inquiry sent</h3>
          <p className={styles.sentText}>
            {client.businessName} received your fleet request and will reach out at {form.contactEmail} or{' '}
            {form.contactPhone}.
          </p>
          <Button onClick={handleClose}>Close</Button>
        </div>
      ) : (
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.grid}>
            <Field id="fleet-company" label="Company name" error={errors.companyName}>
              <input
                id="fleet-company"
                type="text"
                value={form.companyName}
                onChange={setField('companyName')}
                autoComplete="organization"
                aria-invalid={Boolean(errors.companyName)}
                aria-describedby={errors.companyName ? 'fleet-company-error' : undefined}
              />
            </Field>
            <Field id="fleet-contact" label="Contact name" error={errors.contactName}>
              <input
                id="fleet-contact"
                type="text"
                value={form.contactName}
                onChange={setField('contactName')}
                autoComplete="name"
                aria-invalid={Boolean(errors.contactName)}
                aria-describedby={errors.contactName ? 'fleet-contact-error' : undefined}
              />
            </Field>
            <Field id="fleet-phone" label="Phone" error={errors.contactPhone}>
              <input
                id="fleet-phone"
                type="tel"
                inputMode="tel"
                value={form.contactPhone}
                onChange={setField('contactPhone')}
                autoComplete="tel"
                aria-invalid={Boolean(errors.contactPhone)}
                aria-describedby={errors.contactPhone ? 'fleet-phone-error' : undefined}
              />
            </Field>
            <Field id="fleet-email" label="Email" error={errors.contactEmail}>
              <input
                id="fleet-email"
                type="email"
                value={form.contactEmail}
                onChange={setField('contactEmail')}
                autoComplete="email"
                aria-invalid={Boolean(errors.contactEmail)}
                aria-describedby={errors.contactEmail ? 'fleet-email-error' : undefined}
              />
            </Field>
            <Field id="fleet-size" label="Fleet size">
              <select id="fleet-size" value={form.fleetSize} onChange={setField('fleetSize')}>
                <option value="">Select fleet size</option>
                {FLEET_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="fleet-yard" label="Yard or job-site location">
              <input
                id="fleet-yard"
                type="text"
                value={form.yardLocation}
                onChange={setField('yardLocation')}
                placeholder="City, address or nearest highway"
              />
            </Field>
          </div>

          <fieldset className={styles.needs}>
            <legend className={styles.legend}>What do you need?</legend>
            <div className={styles.checks}>
              {FLEET_SERVICE_NEEDS.map((need) => (
                <label key={need} className={`${styles.check} ${needs.includes(need) ? styles.checkOn : ''}`}>
                  <input type="checkbox" checked={needs.includes(need)} onChange={() => toggleNeed(need)} />
                  <span>{need}</span>
                </label>
              ))}
            </div>
            {errors.needs ? (
              <p className={styles.error} role="alert">
                {errors.needs}
              </p>
            ) : null}
          </fieldset>

          <Field id="fleet-notes" label="Notes" hint="Unit types, service intervals, how many trucks, anything that helps.">
            <textarea id="fleet-notes" value={form.notes} onChange={setField('notes')} maxLength={2000} />
          </Field>

          {status === 'error' ? (
            <p className={styles.submitError} role="alert">
              {submitError} You can also call {client.phoneDisplay}.
            </p>
          ) : null}

          <div className={styles.actions}>
            <Button type="submit" size="lg" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending inquiry…' : 'Send fleet inquiry'}
            </Button>
            <Button variant="quiet" onClick={handleClose}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
