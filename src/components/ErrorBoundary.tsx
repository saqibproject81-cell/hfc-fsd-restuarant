import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFF8ED] text-[#151515] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-black/10 rounded-xl p-8 text-center shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#850F19] mb-2">
              HFC Faisalabad
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight mb-3">
              Something needs a refresh
            </h1>
            <p className="text-sm text-neutral-600 mb-6 break-words">
              {this.state.message.startsWith('{')
                ? 'A database permission or network check stopped this request. Please sign in or try again.'
                : this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="px-6 py-3 bg-[#D7192D] text-white text-sm font-semibold rounded-lg hover:bg-[#850F19] transition-colors cursor-pointer"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
