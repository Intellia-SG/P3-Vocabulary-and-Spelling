import { Component } from 'react';
import { Icon } from './Icons';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Keep UI child-safe without exposing stack traces.
  }

  handleRecover = () => {
    this.setState({ hasError: false });
    if (typeof window !== 'undefined') {
      window.location.hash = '#dashboard';
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="ds-error-screen" role="alert">
        <div className="ds-card ds-error-card">
          <div className="ds-empty-icon" aria-hidden="true">
            <Icon name="info" size={28} />
          </div>
          <h1>Something went wrong</h1>
          <p>Your saved progress is safe on this device. Tap below to reload and continue learning.</p>
          <button type="button" className="ds-btn ds-btn-primary" onClick={this.handleRecover}>
            <Icon name="retry" size={18} />
            <span>Reload App</span>
          </button>
        </div>
      </div>
    );
  }
}
