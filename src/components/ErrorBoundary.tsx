import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#012390] text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#052FAE] border border-white/15 p-8 text-center">
            <h1 className="font-display text-[28px] font-medium mb-3">
              Something went wrong
            </h1>
            <p className="text-[14px] text-blue-100 leading-[1.6] mb-6">
              Please reload the page to continue using Hyderabad Tours Club.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-11 px-6 bg-[#1D4ED8] hover:bg-[#2563EB] border border-white/25 text-white text-[14px] font-semibold rounded-lg cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
