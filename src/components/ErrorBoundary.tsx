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
        <div className="min-h-screen bg-gradient-to-b from-[#00155A] via-[#FBB019] to-[#00155A] text-[#0E131F] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-[24px] bg-white border border-[#E2E5EB] p-8 text-center">
            <h1 className="font-display text-[28px] font-bold mb-3">
              Something went wrong
            </h1>
            <p className="text-[14px] text-[#475569] leading-[1.6] mb-6">
              Please reload the page to continue using Hyderabad Tours Club.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-11 px-6 bg-[#FBB019] hover:bg-[#E59D0A] text-[#0E131F] text-[14px] font-semibold rounded-[12px] cursor-pointer"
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
