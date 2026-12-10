import React, { useMemo, useState } from 'react';
import { BookOpen, ExternalLink } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { MedicalDisclaimer } from '../components/MedicalDisclaimer.jsx';
import { Modal } from '../components/Modal.jsx';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';
import { QuickMythsFacts } from '../components/QuickMythsFacts.jsx';
import { MYTHS_VS_FACTS } from '../data/awarenessArticles.js';

const WIKIPEDIA_ARTICLES = {
  'ART-001': 'Blood_donation',
  'ART-002': 'Blood_type#Blood_group_systems',
  'ART-003': 'Blood_donation#Eligibility',
  'ART-004': 'Bombay_blood_group',
  'ART-005': 'Blood_donation',
  'ART-006': 'Blood_donation#After_donation',
  'ART-007': 'Blood_bank',
  'ART-008': 'Blood_donation',
  'ART-009': 'Blood_transfusion#Blood_products',
  'ART-010': 'Blood_donation#Eligibility',
};

export function AwarenessPage() {
  const { store } = useStore();
  const [category, setCategory] = useState('All');
  const [selectedArticle, setSelectedArticle] = useState(null);

  const articles = store.awarenessArticles || [];
  const mythFactsArticle = articles.find((article) => article.id === 'ART-005');
  const mythFacts = mythFactsArticle?.mythFacts || MYTHS_VS_FACTS;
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
        <div className="container page-banner__flex">
          <div>
            <span className="section-kicker">Health Education &amp; Myths vs Facts</span>
            <h1>Awareness Centre</h1>
            <p className="text-muted" style={{ maxWidth: '64ch', marginBottom: 0 }}>
              General educational guides on safe voluntary blood donation, eligibility principles,
              myths and facts, post-donation recovery, and rare blood groups. Always consult qualified
              medical professionals for personal health advice.
            </p>
          </div>
          <PomegranatePhoto variant="banner" alt="" />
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
                <div style={{ marginBottom: '0.6rem' }}>
                  <span className="badge badge--blood">{art.category}</span>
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

          <QuickMythsFacts mythFacts={mythFacts} />
        </div>
      </section>

      <Modal
        open={Boolean(selectedArticle)}
        onClose={() => setSelectedArticle(null)}
        title={selectedArticle?.title || ''}
        subtitle={selectedArticle?.category || ''}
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
        <div className="alert alert--info" style={{ marginTop: '0.75rem' }}>
          <div>
            <a
              href={`https://en.wikipedia.org/wiki/${WIKIPEDIA_ARTICLES[selectedArticle?.id] || 'Blood_donation'}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'block', maxWidth: '100%', overflowWrap: 'anywhere' }}
            >
              Read more about {selectedArticle?.title} on Wikipedia
              <ExternalLink
                size={14}
                aria-hidden="true"
                style={{ display: 'inline', verticalAlign: 'text-bottom', marginLeft: '0.3rem' }}
              />
            </a>
            <p style={{ margin: '0.35rem 0 0', fontSize: '0.75rem', color: 'var(--color-muted)' }}>
              Source: Wikipedia, the free encyclopedia.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
