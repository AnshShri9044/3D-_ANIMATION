import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  componentDidCatch(error) {
    if (this.props.onError) {
      this.props.onError(error);
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, message: '' });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="viewport-overlay error-overlay">
          <div className="overlay-card">
            <AlertTriangle size={28} className="text-danger" />
            <h3>3D Viewer Error</h3>
            <p>{this.state.message}</p>
            <button type="button" className="btn btn-primary" onClick={this.handleReset}>
              <RotateCcw size={15} />
              Reset Viewer
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
