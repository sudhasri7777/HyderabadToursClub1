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
        <div className="min-h-screen bg-[#F4F5F7] text-[#0E131F] flex items-center justify-center p-6">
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
              className="h-11 px-6 bg-[#0F2BD6] hover:bg-[#0A21B0] text-white text-[14px] font-semibold rounded-[12px] cursor-pointer"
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
