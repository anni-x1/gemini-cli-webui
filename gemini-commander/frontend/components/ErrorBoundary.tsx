/**
 * @file ErrorBoundary.tsx
 * @description Error boundary wrapper for runtime-safe rendering with reconnect action.
 * @module ErrorBoundary
 */

'use client';

import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export default class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      message: ''
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message
    };
  }

  handleReconnect = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#0d1117] text-gray-100">
          <p className="text-sm text-red-400">Terminal crashed: {this.state.message}</p>
          <button
            type="button"
            onClick={this.handleReconnect}
            className="rounded bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-500"
          >
            Reconnect
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
