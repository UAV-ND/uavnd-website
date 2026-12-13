import React, { useState, useRef, useEffect } from 'react';
import { Mail, MapPin, Clock, Send, CheckCircle, AlertCircle } from 'lucide-react';
import emailjs from '@emailjs/browser';
import { useBackgroundVideo } from '../hooks/useBackgroundVideo';
import { getPublicVideo } from '../utils/media';
import SectionHeader from './SectionHeader';
import { LAB_ROOM, MEETING_ROOM, MEETING_SCHEDULE, NEWCOMER_LINE } from '../data/meetings';

const CONTACT_VIDEO = getPublicVideo('chase.mp4');

// Subjects where the sender is likely writing on behalf of a company or group.
const ORG_SUBJECTS = ['sponsorship', 'collaboration'];

const LABEL = 'block font-mono text-[11px] tracking-[1px] text-white/90 mb-2';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELD_ORDER = ['name', 'email', 'subject', 'message'] as const;
type FieldName = (typeof FIELD_ORDER)[number];

const FieldError: React.FC<{ id: string; message?: string }> = ({ id, message }) =>
  message ? (
    <p id={`${id}-error`} className="font-mono text-[12px] text-[#fca5a5] mt-2 mb-0">
      {message}
    </p>
  ) : null;

const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    organization: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [videoError, setVideoError] = useState(false);
  // Dim the background video while the visitor is working in the form.
  const [formActive, setFormActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  // True once the visitor picks a subject in the dropdown themselves.
  const subjectTouched = useRef(false);

  useBackgroundVideo(videoRef, { playWhenVisible: true });

  // Any link with data-contact-topic="<subject value>" preselects the subject,
  // so "Join" and "Partner" buttons land on the right form state.
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('[data-contact-topic]');
      const topic = link?.getAttribute('data-contact-topic');
      if (!topic || subjectTouched.current) return;
      setFormData((prev) => ({ ...prev, subject: topic }));
    };
    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const showOrganization = ORG_SUBJECTS.includes(formData.subject);

  const describedBy = (field: FieldName) =>
    ['contact-required-note', errors[field] ? `${field}-error` : ''].filter(Boolean).join(' ');

  const validate = () => {
    const found: Partial<Record<FieldName, string>> = {};
    if (!formData.name.trim()) found.name = 'Enter your name.';
    if (!formData.email.trim()) found.email = 'Enter your email so we can reply.';
    else if (!EMAIL_PATTERN.test(formData.email.trim())) found.email = 'Enter a valid email address, like name@example.com.';
    if (!formData.subject) found.subject = 'Choose what your message is about.';
    if (!formData.message.trim()) found.message = 'Write a short message.';
    return found;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'subject') subjectTouched.current = true;
    if (name in errors) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (submitStatus !== 'idle') {
      setSubmitStatus('idle');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    const firstInvalid = FIELD_ORDER.find((field) => found[field]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const serviceId = 'service_lte9vqm';
      const publicKey = 'xr77qJGEOIsB7CFEN';

      const organization = showOrganization ? formData.organization.trim() : '';
      const templateParams = {
        name: formData.name,
        title: formData.subject,
        organization,
        message: organization ? `Organization: ${organization}\n\n${formData.message}` : formData.message,
        email: formData.email
      };

      // The club's copy is the message that matters: once it is sent, report success.
      await emailjs.send(serviceId, 'template_i0do3ts', templateParams, publicKey);

      setSubmitStatus('success');
      setFormData({ name: '', email: '', subject: '', organization: '', message: '' });
      subjectTouched.current = false;

      // The confirmation auto-reply is best-effort; a failure here must not make
      // the visitor think their message was lost and send it again.
      emailjs.send(serviceId, 'template_lfw1aqz', templateParams, publicKey).catch((autoReplyError) => {
        console.warn('EmailJS auto-reply failed:', autoReplyError);
      });
    } catch (error: any) {
      console.error('EmailJS error:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactInfo = [
    {
      icon: Mail,
      title: "Email",
      details: "uavnd@nd.edu",
      href: "mailto:uavnd@nd.edu",
      description: "Send us an email anytime"
    },
    {
      icon: MapPin,
      title: "Lab Location",
      details: LAB_ROOM,
      description: "University of Notre Dame"
    },
    {
      icon: Clock,
      title: `Meeting Times @ ${MEETING_ROOM}`,
      details: MEETING_SCHEDULE,
      description: `${NEWCOMER_LINE} Members can drop in to their team's session.`
    },
  ];

  return (
    <section id="contact" className="section-padding grain bg-ink relative overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        {!videoError && (
          <video
            ref={videoRef}
            className={`w-full h-full object-cover transition-opacity duration-500 ${formActive ? 'opacity-10' : 'opacity-40'}`}
            src={CONTACT_VIDEO}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            tabIndex={-1}
            onError={() => setVideoError(true)}
          />
        )}
      </div>

      <div className="relative z-[2]">
        <SectionHeader
          index="07"
          label="CONTACT"
          title={<>Get in<br />touch.</>}
          description="Want to join, partner with the club, or ask a question? Send a message and the leadership team will reply within 2 business days."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-line border border-line">
          <div
            id="contact-form"
            className="bg-dark-surface/95 p-7 md:p-9"
            onFocusCapture={() => setFormActive(true)}
            onBlurCapture={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFormActive(false);
            }}
          >
            <p className="font-mono text-[11px] tracking-[1px] text-accent-light mb-6">SEND A MESSAGE</p>
            <form
              noValidate
              onSubmit={handleSubmit}
              className="space-y-5"
              aria-describedby={
                submitStatus === 'success'
                  ? 'contact-success'
                  : submitStatus === 'error'
                    ? 'contact-error'
                    : undefined
              }
            >
              {formData.subject === 'join' && (
                <p className="text-[14px] font-bold text-paper border border-accent/40 bg-accent/10 px-4 py-3 m-0">
                  {NEWCOMER_LINE} No message needed, but feel free to send one.
                </p>
              )}
              <p id="contact-required-note" className="font-mono text-[12px] text-white/90 mb-1">
                All fields marked with an asterisk (*) are required.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="name" className={LABEL}>
                    FULL NAME <span aria-hidden="true" className="text-accent-soft">*</span>
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    aria-required="true"
                    aria-invalid={errors.name ? true : undefined}
                    aria-describedby={describedBy('name')}
                    className="input-field"
                    placeholder="Your full name"
                    autoComplete="name"
                  />
                  <FieldError id="name" message={errors.name} />
                </div>
                <div>
                  <label htmlFor="email" className={LABEL}>
                    EMAIL <span aria-hidden="true" className="text-accent-soft">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    aria-required="true"
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={describedBy('email')}
                    className="input-field"
                    placeholder="name@example.com"
                    autoComplete="email"
                  />
                  <FieldError id="email" message={errors.email} />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className={LABEL}>
                  SUBJECT <span aria-hidden="true" className="text-accent-soft">*</span>
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  required
                  aria-required="true"
                  aria-invalid={errors.subject ? true : undefined}
                  aria-describedby={describedBy('subject')}
                  className="input-field"
                >
                  <option value="">Select a subject</option>
                  <option value="join">Joining the club</option>
                  <option value="sponsorship">Sponsorship or partnership</option>
                  <option value="collaboration">Project or research collaboration</option>
                  <option value="question">Another question</option>
                </select>
                <FieldError id="subject" message={errors.subject} />
              </div>

              {showOrganization && (
                <div>
                  <label htmlFor="organization" className={LABEL}>
                    ORGANIZATION <span className="text-white/60 normal-case tracking-normal">(optional)</span>
                  </label>
                  <input
                    type="text"
                    id="organization"
                    name="organization"
                    value={formData.organization}
                    onChange={handleInputChange}
                    className="input-field"
                    placeholder="Company or group name"
                    autoComplete="organization"
                  />
                </div>
              )}

              <div>
                <label htmlFor="message" className={LABEL}>
                  MESSAGE <span aria-hidden="true" className="text-accent-soft">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  aria-required="true"
                  aria-invalid={errors.message ? true : undefined}
                  aria-describedby={describedBy('message')}
                  rows={6}
                  className="input-field resize-none"
                  placeholder="What would you like to talk about?"
                />
                <FieldError id="message" message={errors.message} />
              </div>

              {submitStatus === 'success' && (
                <div
                  id="contact-success"
                  role="status"
                  aria-live="polite"
                  className="flex items-center gap-2 text-paper bg-accent/10 border border-accent/40 p-3 font-mono text-[12px]"
                >
                  <CheckCircle className="w-4 h-4 flex-shrink-0 text-accent" aria-hidden="true" />
                  <span>Message sent. We&apos;ll reply within 2 business days.</span>
                </div>
              )}

              {submitStatus === 'error' && (
                <div
                  id="contact-error"
                  role="alert"
                  aria-live="assertive"
                  className="flex items-start gap-2 text-red-200 bg-red-500/10 border border-red-500/30 p-3 font-mono text-[12px]"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    The message didn&apos;t go through. Your text is still here: try again, or email{' '}
                    <a href="mailto:uavnd@nd.edu" className="underline underline-offset-4 hover:text-paper">uavnd@nd.edu</a>.
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                aria-busy={isSubmitting}
              >
                {isSubmitting ? 'Sending...' : 'Send Message'}
                <Send className="ml-2 w-4 h-4" aria-hidden="true" />
              </button>
              <p className="font-mono text-[12px] text-white/80 text-center m-0">
                We reply within 2 business days.
              </p>
            </form>
          </div>

          <div className="bg-ink/95 p-7 md:p-9">
            <p className="font-mono text-[11px] tracking-[1px] text-accent-light mb-6">FIND US</p>
            <div className="space-y-0 border border-line">
              {contactInfo.map((info) => {
                const Icon = info.icon;
                return (
                  <div key={info.title} className="flex items-start gap-4 p-5 border-b border-line last:border-b-0">
                    <div className="w-10 h-10 border border-line flex items-center justify-center flex-shrink-0 text-accent">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-[13px] font-bold text-paper uppercase tracking-tight mb-1">{info.title}</h3>
                      {Array.isArray(info.details) ? (
                        <div className="font-mono text-[12px] text-white space-y-1 mb-1">
                          {info.details.map((detail) => (
                            <div key={detail}>{detail}</div>
                          ))}
                        </div>
                      ) : info.href ? (
                        <a href={info.href} className="block font-mono text-[12px] text-white mb-1 underline decoration-white/30 underline-offset-4 hover:text-accent-soft hover:decoration-accent-light transition-colors">
                          {info.details}
                        </a>
                      ) : (
                        <p className="font-mono text-[12px] text-white mb-1">{info.details}</p>
                      )}
                      <p className="font-mono text-[12px] text-white/90">{info.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
