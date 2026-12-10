import React, { useState } from 'react';
import { Mail, MapPin, Send } from 'lucide-react';
import { analyticsService } from '../services/index.js';
import { useStore } from '../context/StoreContext.jsx';

export function ContactPage() {
  const { store, addToast } = useStore();
  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'General Inquiry',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(null);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.message.trim().length < 10) {
      next.message = 'Message must be at least 10 characters.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    const saved = await analyticsService.submitContactForm(form);
    setSubmitted(saved);
    setForm({ name: '', email: '', topic: 'General Inquiry', message: '' });
    addToast(
      'Inquiry Submitted',
      'Your message has been logged with the Pomegranate coordination desk.'
    );
  };

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <span className="section-kicker">Reach Out</span>
          <h1>Contact Us</h1>
          <p className="text-muted" style={{ maxWidth: '62ch', marginBottom: 0 }}>
            Send feedback, campus blood drive inquiries, hospital onboarding requests, or privacy questions.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="split-panel">
            <div className="card">
              <h2 className="card__title" style={{ marginBottom: '1rem' }}>Send a Message</h2>

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-field">
                  <label className="form-label" htmlFor="contact-name">
                    Full Name <span className="form-required">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    className={`form-control ${errors.name ? 'form-control--error' : ''}`}
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  />
                  {errors.name && <span className="form-error">{errors.name}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="contact-email">
                    Email Address <span className="form-required">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    className={`form-control ${errors.email ? 'form-control--error' : ''}`}
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  />
                  {errors.email && <span className="form-error">{errors.email}</span>}
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="contact-topic">Topic</label>
                  <select
                    id="contact-topic"
                    className="form-control"
                    value={form.topic}
                    onChange={(e) => setForm((p) => ({ ...p, topic: e.target.value }))}
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Campus Drive Partnership">Campus Drive Partnership</option>
                    <option value="Hospital / Blood Bank Partnership">Hospital / Blood Bank Partnership</option>
                    <option value="Privacy & Data Inquiry">Privacy &amp; Data Inquiry</option>
                  </select>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="contact-msg">
                    Message <span className="form-required">*</span>
                  </label>
                  <textarea
                    id="contact-msg"
                    className={`form-control ${errors.message ? 'form-control--error' : ''}`}
                    value={form.message}
                    onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                  />
                  {errors.message && <span className="form-error">{errors.message}</span>}
                </div>

                <button type="submit" className="btn btn--primary">
                  <Send size={15} /> Submit Message
                </button>
              </form>

              {submitted && (
                <div className="alert alert--success" style={{ marginTop: '1rem' }}>
                  <div>
                    Inquiry <span className="mono">{submitted.id}</span> recorded in your workspace.
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="card card--soft">
                <h3>Pomegranate Coordination Desk</h3>
                <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                  Community Blood Donor &amp; Emergency Assistance Platform
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Mail size={16} color="#B51F36" /> care@pomegranate.org.in
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <MapPin size={16} color="#477A55" /> Bengaluru · Chennai · Hyderabad · Mumbai · Pune · New Delhi
                  </span>
                </div>
              </div>

              {(store.contactSubmissions || []).length > 0 && (
                <div className="card">
                  <h3 className="card__title">Recent Inquiries ({store.contactSubmissions.length})</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.75rem' }}>
                    {store.contactSubmissions.slice(0, 4).map((msg) => (
                      <div key={msg.id} className="card card--soft" style={{ padding: '0.75rem' }}>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>
                          <span className="mono">{msg.id}</span> · {msg.topic}
                        </div>
                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                          {msg.name} ({msg.email})
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
