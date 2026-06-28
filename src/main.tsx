import {StrictMode, Component, ErrorInfo, ReactNode} from 'react';
import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

console.log("VANTAGE: Runtime environment check...");

class ErrorBoundary extends Component<{children: ReactNode}, {hasError: boolean}> {
  constructor(props: {children: ReactNode}) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("VANTAGE Runtime Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-full flex-col items-center justify-center bg-[#0A0A0B] text-white p-8 text-center">
          <h1 className="text-xl font-bold text-red-500 mb-4">CRITICAL_SYSTEM_FAILURE</h1>
          <p className="text-sm text-zinc-500 mb-6">The autonomous intelligence mesh has encountered an unrecoverable exception.</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 rounded-lg text-sm font-bold"
          >
            REBOOT_VANTAGE
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

import {AuthProvider} from './lib/AuthContext.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ErrorBoundary>
  </StrictMode>,
);
