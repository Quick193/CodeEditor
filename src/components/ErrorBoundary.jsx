import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
  }

  handleReset = () => {
    // Clear localStorage if needed
    try {
      localStorage.removeItem('ide_files');
    } catch (e) {
      console.error('Failed to clear localStorage:', e);
    }
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-screen flex items-center justify-center bg-gray-900">
          <div className="bg-red-900/20 border border-red-500 rounded-lg p-6 max-w-2xl mx-4">
            <h2 className="text-red-400 text-xl font-semibold mb-4">Something went wrong</h2>
            <p className="text-gray-300 text-sm mb-4">
              {this.state.error?.toString() || 'Unknown error occurred'}
            </p>
            {this.state.errorInfo && (
              <details className="mb-4">
                <summary className="text-gray-400 text-sm cursor-pointer mb-2">Error Details</summary>
                <pre className="text-xs text-gray-500 bg-gray-800 p-3 rounded overflow-auto max-h-64">
                  {this.state.errorInfo.componentStack}
                </pre>
              </details>
            )}
            <div className="flex gap-3">
              <button
                onClick={this.handleReset}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm"
              >
                Reset & Reload
              </button>
              <button
                onClick={() => this.setState({ hasError: false, error: null, errorInfo: null })}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded text-sm"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

