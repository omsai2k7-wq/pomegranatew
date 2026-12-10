import React, { useEffect, useState } from 'react';
import './QuickMythsFacts.css';

export function QuickMythsFacts({ mythFacts }) {
  const [expandedIndexes, setExpandedIndexes] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return mythFacts.map((_, index) => index);
    }
    return [];
  });

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const revealAllIfReduced = () => {
      if (preference.matches) {
        setExpandedIndexes(mythFacts.map((_, index) => index));
      }
    };
    preference.addEventListener('change', revealAllIfReduced);
    return () => preference.removeEventListener('change', revealAllIfReduced);
  }, [mythFacts.length]);

  const allRevealed =
    mythFacts.length > 0 && mythFacts.every((_, index) => expandedIndexes.includes(index));

  const toggleFact = (index) => {
    setExpandedIndexes((current) =>
      current.includes(index) ? current.filter((item) => item !== index) : [...current, index]
    );
  };

  return (
    <section className="quick-myths card card--soft" aria-labelledby="quick-myths-heading">
      <div className="quick-myths__header">
        <h2 className="card__title" id="quick-myths-heading">Quick Myths vs Facts Check</h2>
        <div className="quick-myths__actions">
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => setExpandedIndexes(mythFacts.map((_, index) => index))}
            disabled={allRevealed}
          >
            Reveal all
          </button>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => setExpandedIndexes([])}
            disabled={expandedIndexes.length === 0}
          >
            Hide all
          </button>
        </div>
      </div>

      <div className="quick-myths__grid">
        {mythFacts.map((pair, index) => {
          const isExpanded = expandedIndexes.includes(index);
          const factId = `quick-myth-fact-${index}`;
          return (
            <article className="quick-myths__card" key={`${index}-${pair.myth}`}>
              <button
                type="button"
                className="quick-myths__myth"
                aria-expanded={isExpanded}
                aria-controls={factId}
                onClick={() => toggleFact(index)}
              >
                <span className="quick-myths__tag quick-myths__tag--myth">Myth</span>
                <span>{pair.myth}</span>
              </button>
              <div
                id={factId}
                className="quick-myths__fact"
                hidden={!isExpanded}
              >
                <span className="quick-myths__tag quick-myths__tag--fact">Fact</span>
                <p>{pair.fact}</p>
              </div>
            </article>
          );
        })}
      </div>

      <p className="quick-myths__note">
        General information only, not medical advice. Eligibility is always decided by qualified healthcare professionals at the blood centre.
      </p>
    </section>
  );
}
