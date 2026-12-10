import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import { PomegranatePhoto } from '../components/PomegranatePhoto.jsx';

export function NotFoundPage() {
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 620, textAlign: 'center' }}>
        <div className="card card--blush" style={{ padding: '3rem 1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
            <PomegranatePhoto variant="section" alt="Split-open pomegranate illustration for missing page" />
          </div>
          <span className="badge badge--blood mono">404 · Route Not Found</span>
          <h1 style={{ marginTop: '0.75rem' }}>We couldn’t find that page</h1>
          <p className="text-muted">
            The link you followed may have moved, or the page does not exist in Pomegranate. Use one
            of the safe routes below to continue.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1.25rem' }}>
            <Link to="/" className="btn btn--primary">
              <Home size={16} /> Back to Home
            </Link>
            <Link to="/find-donors" className="btn btn--secondary">
              <Search size={16} /> Find Blood Donors
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
