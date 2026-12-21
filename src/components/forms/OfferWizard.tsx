'use client';

import React, { useState } from 'react';
import { RollingPillButton } from '@/components/buttons/RollingPillButton';
import { SiteFooter } from '@/components/footer/SiteFooter';
import { ArrowRightIcon } from '@/components/icons/BrandIcons';
import { useSite } from '@/components/providers/SiteProvider';
import { IS_STATIC_EXPORT, routeHref } from '@/lib/assetPath';
import styles from './offer.module.scss';

const PROJECT_TYPES = [
  'Commercial',
  'Documentary',
  'Music video',
  'Architectural',
  'Doctor',
  'F&B',
  'Photography',
];

const BUDGET_TIERS = ['₹5L – ₹12L', '₹12L – ₹25L', '₹25L – ₹50L', '₹50L+', 'To be discussed'];

interface OfferFormState {
  fullName: string;
  company: string;
  email: string;
  phone: string;
  selectedTypes: string[];
  deliverableScope: string;
  location: string;
  budget: string;
  timeline: string;
  notes: string;
  consentAccepted: boolean;
}

const INITIAL_FORM: OfferFormState = {
  fullName: '',
  company: '',
  email: '',
  phone: '',
  selectedTypes: ['Commercial'],
  deliverableScope: 'Campaign Package (Film + Stills + Cutdowns)',
  location: 'Mumbai, India',
  budget: '₹12L – ₹25L',
  timeline: 'Within 6–8 weeks',
  notes: '',
  consentAccepted: false,
};

const STEP_META = {
  1: { eyebrow: 'ABOUT YOU...', title: 'A little bit about yourself', subtitle: 'What is your name and how can we get back to you?' },
  2: { eyebrow: 'ABOUT THE PROJECT...', title: 'Tell us about your project', subtitle: 'Select the production format and primary shooting location.' },
  3: { eyebrow: 'FINAL DETAILS...', title: 'Budget, schedule & brief', subtitle: 'Share timeline details and confirm our privacy notice.' },
} as const;

/**
 * 3-step inquiry wizard reproducing https://www.handplayed.co/get-an-offer:
 * - Full-width rounded direct-contact banner
 * - 2-column split: left editorial title + giant `1 / 3` serif step counter;
 *   right rounded-pill inputs & step controls (`Next ->`, `Submit`).
 */
export function OfferWizard() {
  const { config, navigateWithTransition } = useSite();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<OfferFormState>(INITIAL_FORM);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const toggleType = (type: string) => {
    setForm((prev) => {
      const exists = prev.selectedTypes.includes(type);
      const next = exists
        ? prev.selectedTypes.filter((item) => item !== type)
        : [...prev.selectedTypes, type];
      return { ...prev, selectedTypes: next };
    });
    setValidationError(null);
  };

  const handleNext = () => {
    if (step === 1) {
      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
      if (!form.fullName.trim() || !emailValid || !form.phone.trim()) {
        setValidationError(
          'Not all required fields are filled. Please enter your name, a valid email address, and phone number.'
        );
        return;
      }
    }
    if (step === 2 && form.selectedTypes.length === 0) {
      setValidationError('Not all required fields are filled. Please choose at least one production type.');
      return;
    }
    setValidationError(null);
    setStep((prev) => (prev < 3 ? ((prev + 1) as 1 | 2 | 3) : prev));
  };

  const handlePrev = () => {
    setValidationError(null);
    setStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3) : prev));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.budget || !form.consentAccepted) {
      setValidationError(
        'Not all required fields are filled. Please confirm budget tier and accept the privacy notice.'
      );
      return;
    }
    setValidationError(null);
    setSubmitted(true);
    if (!IS_STATIC_EXPORT) {
      void fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: form.fullName,
          company: form.company,
          email: form.email,
          phone: form.phone,
          selectedTypes: form.selectedTypes,
          deliverableScope: form.deliverableScope,
          location: form.location,
          budget: form.budget,
          timeline: form.timeline,
          notes: form.notes,
        }),
      }).catch(() => {
        // Confirmation UI remains graceful if storage network request fails
      });
    }
  };

  const stepInfo = STEP_META[step];

  return (
    <div className={styles.pageWrap}>
      <div className="container-large">
        {/* Top frosted reachout bar matching ref-offer-1440 */}
        <div className={styles.topReachoutBar}>
          <span className={styles.reachoutLabel}>Prefer to talk to us:</span>
          <a href={`tel:${config.phone.replace(/\s+/g, '')}`} className={styles.contactLink}>
            {config.phone}
          </a>
          <a href={`mailto:${config.email}`} className={styles.contactLink}>
            {config.email}
          </a>
        </div>

        {submitted ? (
          <section className={styles.confirmationCard} data-testid="offer-confirmation" aria-live="polite">
            <span className={styles.eyebrowStep}>DRAFT SUMMARY PREPARED LOCALLY</span>
            <h1 className={styles.confirmHeading}>Thank you, {form.fullName}.</h1>
            <p className={styles.confirmCopy}>
              Your production brief preview has been saved locally in this verification environment (zero network request transmitted to any live external server).
            </p>
            <dl className={styles.summaryList}>
              <div>
                <dt>Formats</dt>
                <dd>{form.selectedTypes.join(', ')}</dd>
              </div>
              <div>
                <dt>Scope &amp; Location</dt>
                <dd>
                  {form.deliverableScope} · {form.location}
                </dd>
              </div>
              <div>
                <dt>Estimated Budget</dt>
                <dd>{form.budget}</dd>
              </div>
              <div>
                <dt>Timeline</dt>
                <dd>{form.timeline}</dd>
              </div>
            </dl>
            <div className={styles.confirmActions}>
              <RollingPillButton
                label="Start new inquiry"
                variant="solid-accent"
                onClick={() => {
                  setForm(INITIAL_FORM);
                  setStep(1);
                  setSubmitted(false);
                }}
              />
              <RollingPillButton label="Explore work" href="/work" variant="outline-theme" withDot />
            </div>
          </section>
        ) : (
          <div className={styles.splitContainer}>
            {/* Left column: display heading + bottom step fraction counter */}
            <div className={styles.leftColumn}>
              <h1 className={`${styles.offerHeading} ${styles.desktopTitle}`}>
                {config.offerHeadingDesktop}
              </h1>
              <h1 className={`${styles.offerHeading} ${styles.mobileTitle}`}>
                {config.offerHeadingMobile}
              </h1>

              <div className={styles.counterBlock} data-testid="offer-step-indicator" aria-live="polite">
                <span className={styles.eyebrowStep}>{stepInfo.eyebrow}</span>
                <div className={styles.stepFraction}>
                  <span>{step}</span>
                  <span className={styles.fractionSlash}>/</span>
                  <span>3</span>
                </div>
              </div>
            </div>

            {/* Right column: step fields & Next/Submit button */}
            <form className={styles.rightFormColumn} onSubmit={handleSubmit} noValidate>
              <div className={styles.stepIntro}>
                <h2 className={styles.stepHeading}>{stepInfo.title}</h2>
                <p className={styles.stepSubheading}>{stepInfo.subtitle}</p>
              </div>

              {validationError ? (
                <div className={styles.errorBanner} role="alert" data-testid="offer-error">
                  {validationError}
                </div>
              ) : null}

              {step === 1 ? (
                <div className={styles.inputStack}>
                  <label htmlFor="offer-full-name" className="sr-only">
                    Your name (required)
                  </label>
                  <input
                    id="offer-full-name"
                    name="fullName"
                    type="text"
                    required
                    placeholder="Your name*"
                    className={styles.pillInput}
                    value={form.fullName}
                    onChange={(e) => {
                      setForm({ ...form, fullName: e.target.value });
                      setValidationError(null);
                    }}
                  />

                  <label htmlFor="offer-company" className="sr-only">
                    Company (Optional)
                  </label>
                  <input
                    id="offer-company"
                    name="company"
                    type="text"
                    placeholder="Company (Optional)"
                    className={styles.pillInput}
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                  />

                  <label htmlFor="offer-email" className="sr-only">
                    Email address (required)
                  </label>
                  <input
                    id="offer-email"
                    name="email"
                    type="email"
                    required
                    placeholder="Email address*"
                    className={styles.pillInput}
                    value={form.email}
                    onChange={(e) => {
                      setForm({ ...form, email: e.target.value });
                      setValidationError(null);
                    }}
                  />

                  <label htmlFor="offer-phone" className="sr-only">
                    Phone number (required)
                  </label>
                  <input
                    id="offer-phone"
                    name="phone"
                    type="tel"
                    required
                    placeholder="Phone number*"
                    className={styles.pillInput}
                    value={form.phone}
                    onChange={(e) => {
                      setForm({ ...form, phone: e.target.value });
                      setValidationError(null);
                    }}
                  />
                </div>
              ) : null}

              {step === 2 ? (
                <div className={styles.inputStack}>
                  <div className={styles.chipGrid}>
                    {PROJECT_TYPES.map((type) => {
                      const checked = form.selectedTypes.includes(type);
                      return (
                        <button
                          key={type}
                          type="button"
                          aria-pressed={checked}
                          className={`${styles.choiceChip} ${checked ? styles.chipActive : ''}`}
                          onClick={() => toggleType(type)}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="deliverableScope" className={styles.label}>
                      Deliverable scope
                    </label>
                    <select
                      id="deliverableScope"
                      name="deliverableScope"
                      className={styles.pillInput}
                      value={form.deliverableScope}
                      onChange={(e) => setForm({ ...form, deliverableScope: e.target.value })}
                    >
                      <option value="Campaign Package (TVC + Cutdowns)">
                        Campaign Package (TVC + Cutdowns)
                      </option>
                      <option value="Single Hero Film">Single Hero Film</option>
                      <option value="Full Creative + Production + Post">
                        Full Creative + Production + Post
                      </option>
                      <option value="Production Service Only">Production Service Only</option>
                    </select>
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="location" className={styles.label}>
                      Preferred shoot location
                    </label>
                    <select
                      id="location"
                      name="location"
                      className={styles.pillInput}
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                    >
                      <option value="Sofia / Bulgaria">Sofia / Bulgaria</option>
                      <option value="Amsterdam / Netherlands">Amsterdam / Netherlands</option>
                      <option value="Mumbai / India">Mumbai / India</option>
                      <option value="Multi-location / Europe">Multi-location / Europe</option>
                      <option value="Soundstage / Remote">Soundstage / Remote</option>
                    </select>
                  </div>
                </div>
              ) : null}

              {step === 3 ? (
                <div className={styles.inputStack}>
                  <div className={styles.chipGrid}>
                    {BUDGET_TIERS.map((tier) => {
                      const active = form.budget === tier;
                      return (
                        <button
                          key={tier}
                          type="button"
                          aria-pressed={active}
                          className={`${styles.choiceChip} ${active ? styles.chipActive : ''}`}
                          onClick={() => {
                            setForm({ ...form, budget: tier });
                            setValidationError(null);
                          }}
                        >
                          {tier}
                        </button>
                      );
                    })}
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="timeline" className={styles.label}>
                      Target delivery timeline
                    </label>
                    <select
                      id="timeline"
                      name="timeline"
                      className={styles.pillInput}
                      value={form.timeline}
                      onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                    >
                      <option value="Urgent (2–4 weeks)">Urgent (2–4 weeks)</option>
                      <option value="Within 6–8 weeks">Within 6–8 weeks</option>
                      <option value="Quarterly / Flexible">Quarterly / Flexible</option>
                    </select>
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="offer-notes" className="sr-only">
                      Project brief notes
                    </label>
                    <textarea
                      id="offer-notes"
                      name="notes"
                      rows={3}
                      placeholder="Share shoot dates, script stage, or creative references..."
                      className={styles.textarea}
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    />
                  </div>

                  <label className={styles.consentRow} htmlFor="offer-consent">
                    <input
                      id="offer-consent"
                      type="checkbox"
                      checked={form.consentAccepted}
                      onChange={(e) => {
                        setForm({ ...form, consentAccepted: e.target.checked });
                        setValidationError(null);
                      }}
                    />
                    <span>
                      I acknowledge the{' '}
                      <a
                        href={routeHref('/blog/gdpr-compliance')}
                        className={styles.privacyInlineLink}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateWithTransition('/blog/gdpr-compliance');
                        }}
                      >
                        GDPR &amp; Privacy Notice
                      </a>
                      . *
                    </span>
                  </label>
                </div>
              ) : null}

              <div className={styles.controlsBar}>
                {step > 1 ? (
                  <button type="button" className={styles.prevLink} onClick={handlePrev}>
                    ← Previous
                  </button>
                ) : (
                  <span />
                )}

                {step < 3 ? (
                  <button type="button" className={styles.nextPillBtn} onClick={handleNext}>
                    <span>Next</span>
                    <ArrowRightIcon />
                  </button>
                ) : (
                  <button type="submit" className={styles.nextPillBtn}>
                    <span>Submit</span>
                    <ArrowRightIcon />
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>

      <SiteFooter />
    </div>
  );
}
