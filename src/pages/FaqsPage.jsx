import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';

export function FaqsPage() {
  const { store } = useStore();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [openId, setOpenId] = useState(store.faqs?.[0]?.id || null);

  const faqs = store.faqs || [];
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(faqs.map((f) => f.category)))],
    [faqs]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter((f) => {
      if (cat !== 'All' && f.category !== cat) return false;
      if (!q) return true;
      return `${f.question} ${f.answer} ${f.category}`.toLowerCase().includes(q);
    });
  }, [faqs, cat, query]);

  return (
    <div>
      <section className="page-banner">
        <div className="container page-banner__flex">
          <div>
            <span className="section-kicker">Help &amp; Guidance</span>
            <h1>Frequently Asked Questions</h1>
            <p className="text-muted" style={{ maxWidth: '62ch', marginBottom: 0 }}>
              Answers about Pomegranate’s Discovery Score, donor privacy, rare Bombay (hh) safety
              guards, emergency workflows, and data storage.
            </p>
          </div>
          <PomegranatePhoto variant="banner" alt="" />
        </div>
      </section>

      <section className="section">
        <div className="container" style={{ maxWidth: 920 }}>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
            <div className="table-search" style={{ maxWidth: 360 }}>
              <Search size={16} className="table-search__icon" />
              <input
                type="search"
                className="form-control"
                placeholder="Search questions or keywords…"
                aria-label="Search FAQs"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              className="form-control"
              style={{ width: 'auto', minWidth: 180 }}
              aria-label="Filter FAQs by category"
              value={cat}
              onChange={(e) => setCat(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState title="No FAQs matched your search" />
          ) : (
            <div className="faq-list">
              {filtered.map((faq) => {
                const isOpen = openId === faq.id;
                return (
                  <div key={faq.id} className="faq-item">
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenId(isOpen ? null : faq.id)}
                    >
                      <span>
                        <span className="badge badge--neutral" style={{ marginRight: 8 }}>
                          {faq.category}
                        </span>
                        {faq.question}
                      </span>
                      {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </button>
                    {isOpen && <div className="faq-body">{faq.answer}</div>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
