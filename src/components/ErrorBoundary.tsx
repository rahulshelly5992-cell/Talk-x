import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred in TalkX.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('TalkX ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 tx-canvas">
          <div className="max-w-md w-full rounded-2xl border p-6 tx-surface text-center space-y-4">
            <div className="w-12 h-12 rounded-xl bg-rose-500/15 text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle size={24} />
            </div>
            <h1 className="text-lg font-semibold">Something went wrong</h1>
            <p className="text-sm tx-muted break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl tx-accent-bg text-sm font-medium cursor-pointer"
            >
              <RotateCcw size={16} />
              Reload TalkX
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
