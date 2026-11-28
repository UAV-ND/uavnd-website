import React, { useState, useRef } from 'react';
import { Mail, MapPin, Clock, Send, CheckCircle, AlertCircle } from 'lucide-react';
import emailjs from '@emailjs/browser';
import { useBackgroundVideo } from '../hooks/useBackgroundVideo';
import { getPublicVideo } from '../utils/media';
import SectionHeader from './SectionHeader';

const CONTACT_VIDEO = getPublicVideo('chase.mp4');

const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useBackgroundVideo(videoRef, { playWhenVisible: true });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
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
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const serviceId = 'service_lte9vqm';
      const publicKey = 'xr77qJGEOIsB7CFEN';

      const templateParams = {
        name: formData.name,
        title: formData.subject,
        message: formData.message,
        email: formData.email
      };

      await emailjs.send(serviceId, 'template_i0do3ts', templateParams, publicKey);
      await emailjs.send(serviceId, 'template_lfw1aqz', templateParams, publicKey);

      setSubmitStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '' });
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
      description: "Send us an email anytime"
    },
    {
      icon: MapPin,
      title: "Lab Location",
      details: "Fitzpatrick Hall of Engineering - A54",
      description: "University of Notre Dame"
    },
    {
      icon: Clock,
      title: "Meeting Times @ Fitzpatrick B19",
      details: [
        "Mon: Software Subteam • 5:30-7:30 PM",
        "Mon: Electrical Subteam • 6:30-8:30 PM",
        "Tue: Vehicles Subteam • 6:30-8:30 PM",
        "Wed: General Meeting • 7:00-9:00 PM",
      ],
      description: "Drop in anytime during these hours"
    },
  ];

  return (
    <section id="contact" className="section-padding grain bg-ink relative overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        {!videoError && (
          <video
            ref={videoRef}
            className="w-full h-full object-cover opacity-40"
            src={CONTACT_VIDEO}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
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
          description="Ready to join the mission or have questions about UAV technology? Transmit below."
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-line border border-line">
          <div className="bg-dark-surface/95 p-7 md:p-9">
            <p className="font-mono text-[10px] tracking-[1px] text-accent-light mb-6">TRANSMIT MESSAGE</p>
            <form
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
              <p id="contact-required-note" className="font-mono text-[11px] text-white/90 mb-1">
                All fields marked with an asterisk (*) are required.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="name" className="block font-mono text-[11px] tracking-[1px] text-white/90 mb-2">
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
                    aria-invalid={submitStatus === 'error' || undefined}
                    aria-describedby={
                      submitStatus === 'error'
                        ? 'contact-required-note contact-error'
                        : 'contact-required-note'
                    }
                    className="input-field"
                    placeholder="Your full name"
                    autoComplete="name"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block font-mono text-[11px] tracking-[1px] text-white/90 mb-2">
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
                    aria-invalid={submitStatus === 'error' || undefined}
                    aria-describedby={
                      submitStatus === 'error'
                        ? 'contact-required-note contact-error'
                        : 'contact-required-note'
                    }
                    className="input-field"
                    placeholder="your.email@nd.edu"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="subject" className="block font-mono text-[11px] tracking-[1px] text-white/90 mb-2">
                  SUBJECT <span aria-hidden="true" className="text-accent-soft">*</span>
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  required
                  aria-required="true"
                  aria-invalid={submitStatus === 'error' || undefined}
                  aria-describedby={
                    submitStatus === 'error'
                      ? 'contact-required-note contact-error'
                      : 'contact-required-note'
                  }
                  className="input-field"
                >
                  <option value="">Select a subject</option>
                  <option value="join">I want to join the club</option>
                  <option value="project">I have a project idea</option>
                  <option value="sponsorship">Sponsorship inquiry</option>
                  <option value="collaboration">Collaboration opportunity</option>
                  <option value="question">General question</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block font-mono text-[11px] tracking-[1px] text-white/90 mb-2">
                  MESSAGE <span aria-hidden="true" className="text-accent-soft">*</span>
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  aria-required="true"
                  aria-invalid={submitStatus === 'error' || undefined}
                  aria-describedby={
                    submitStatus === 'success'
                      ? 'contact-required-note contact-success'
                      : submitStatus === 'error'
                        ? 'contact-required-note contact-error'
                        : 'contact-required-note'
                  }
                  rows={6}
                  className="input-field resize-none"
                  placeholder="Tell us about yourself, your interests, or any questions..."
                />
              </div>

              {submitStatus === 'success' && (
                <div
                  id="contact-success"
                  role="status"
                  aria-live="polite"
                  className="flex items-center gap-2 text-vio-soft bg-vio/10 border border-vio/25 p-3 font-mono text-[11px]"
                >
                  <CheckCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  <span>Message sent. We&apos;ll get back to you soon.</span>
                </div>
              )}

              {submitStatus === 'error' && (
                <div
                  id="contact-error"
                  role="alert"
                  aria-live="assertive"
                  className="flex items-center gap-2 text-red-300 bg-red-500/10 border border-red-500/25 p-3 font-mono text-[11px]"
                >
                  <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  <span>Failed to send. Email uavnd@nd.edu directly.</span>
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
            </form>
          </div>

          <div className="bg-ink/95 p-7 md:p-9">
            <p className="font-mono text-[10px] tracking-[1px] text-accent-light mb-6">STATION DATA</p>
            <div className="space-y-0 border border-line">
              {contactInfo.map((info) => {
                const Icon = info.icon;
                return (
                  <div key={info.title} className="flex items-start gap-4 p-5 border-b border-line last:border-b-0">
                    <div className="w-10 h-10 border border-line flex items-center justify-center flex-shrink-0 text-accent">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-[13px] font-bold text-paper uppercase tracking-tight mb-1">{info.title}</h4>
                      {Array.isArray(info.details) ? (
                        <div className="font-mono text-[12px] text-white space-y-1 mb-1">
                          {info.details.map((detail) => (
                            <div key={detail}>{detail}</div>
                          ))}
                        </div>
                      ) : (
                        <p className="font-mono text-[12px] text-white mb-1">{info.details}</p>
                      )}
                      <p className="font-mono text-[12px] text-white/90">{info.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 font-mono text-[11px] tracking-[0.5px] text-white/90 leading-[2]">
              <div><span className="text-white">LAT</span> 41.7032° N</div>
              <div><span className="text-white">LON</span> 86.2390° W</div>
              <div><span className="text-white">FREQ</span> uavnd@nd.edu</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
