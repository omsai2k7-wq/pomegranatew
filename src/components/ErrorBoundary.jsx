import React from 'react';
import { RotateCcw } from 'lucide-react';
import { PomegranatePhoto } from './PomegranatePhoto.jsx';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected interface error occurred.',
    };
  }

  componentDidCatch(error, info) {
    console.error('Pomegranate ErrorBoundary caught:', error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="container section" style={{ maxWidth: 640 }}>
          <div className="card card--blush" role="alert">
            <div style={{ marginBottom: '0.75rem' }}>
              <PomegranatePhoto variant="spot" alt="" />
            </div>
            <h2>Something went wrong</h2>
            <p className="text-muted">
              Pomegranate encountered an unexpected error while rendering this view. Your saved
              session and platform records remain safe.
            </p>
            <p className="mono" style={{ fontSize: '0.8rem', color: '#78172B' }}>
              {this.state.errorMessage}
            </p>
            <button type="button" className="btn btn--primary" onClick={this.handleReload}>
              <RotateCcw size={16} /> Return to Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
