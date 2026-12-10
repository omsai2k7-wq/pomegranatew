import React, { useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer.jsx';
import { Modal } from '../components/Modal.jsx';
import { formatDateShort } from '../utils/date.js';

export function AwarenessPage() {
  const { store } = useStore();
  const [category, setCategory] = useState('All');
  const [selectedArticle, setSelectedArticle] = useState(null);

  const articles = store.awarenessArticles || [];
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(articles.map((a) => a.category)))],
    [articles]
  );

  const visible = useMemo(
    () =>
      category === 'All'
        ? articles
        : articles.filter((a) => a.category === category),
    [articles, category]
  );

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <span className="section-kicker">Health Education &amp; Myths vs Facts</span>
          <h1>Awareness Centre</h1>
          <p className="text-muted" style={{ maxWidth: '64ch', marginBottom: 0 }}>
            General educational guides on safe voluntary blood donation, eligibility principles,
            myths and facts, post-donation recovery, and rare blood groups. Always consult qualified
            medical professionals for personal health advice.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <MedicalDisclaimer />

          <div className="tabs" role="tablist" aria-label="Awareness article categories">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                className={`tab-btn ${category === cat ? 'tab-btn--active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid-2">
            {visible.map((art) => (
              <article key={art.id} className="card card--interactive">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                  <span className="badge badge--blood">{art.category}</span>
                  <span className="text-muted" style={{ fontSize: '0.78rem' }}>
                    {art.readTime} · {formatDateShort(art.updatedAt)}
                  </span>
                </div>
                <h3>{art.title}</h3>
                <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                  {art.summary}
                </p>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => setSelectedArticle(art)}
                >
                  <BookOpen size={15} /> Read Full Guide
                </button>
              </article>
            ))}
          </div>

          <div className="card card--soft">
            <h2 className="card__title" style={{ marginBottom: '0.75rem' }}>
              Quick Myths vs Facts Check
            </h2>
            <div className="grid-3">
              {[
                { myth: 'Donation causes permanent weakness.', fact: 'Plasma recovers in 24–48 hours with hydration; red cells replenish over subsequent weeks.' },
                { myth: 'Vegetarians cannot donate blood.', fact: 'Healthy vegetarians with adequate hemoglobin levels donate safely every day.' },
                { myth: 'Bombay (hh) can receive O- blood.', fact: 'False and dangerous. Ordinary O carries H antigen; hh recipients require confirmed hh units.' },
              ].map((item, i) => (
                <div key={i} className="card" style={{ padding: '1rem' }}>
                  <div style={{ color: '#B51F36', fontWeight: 700, fontSize: '0.84rem' }}>
                    Myth: {item.myth}
                  </div>
                  <div style={{ color: '#335B3E', fontSize: '0.86rem', marginTop: '0.45rem' }}>
                    <strong>Fact:</strong> {item.fact}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Modal
        open={Boolean(selectedArticle)}
        onClose={() => setSelectedArticle(null)}
        title={selectedArticle?.title || ''}
        subtitle={
          selectedArticle
            ? `${selectedArticle.category} · ${selectedArticle.readTime}`
            : ''
        }
        footer={
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => setSelectedArticle(null)}
          >
            Close Article
          </button>
        }
      >
        <p style={{ lineHeight: 1.7 }}>{selectedArticle?.content}</p>
        <div className="alert alert--info" style={{ marginTop: '1rem' }}>
          <div>
            <strong>Consult a Physician:</strong> This article provides general education only.
            Always confirm eligibility and care steps with a qualified healthcare professional.
          </div>
        </div>
      </Modal>
    </div>
  );
}
