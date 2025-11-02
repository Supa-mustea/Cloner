import React, { ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

// Fix: The component was not correctly inheriting properties like `props` from React.Component.
// Changed from extending a named `Component` import to extending `React.Component` directly.
// This resolves the TypeScript error "Property 'props' does not exist on type 'ErrorBoundary'".
class ErrorBoundary extends React.Component<ErrorBoundaryProps, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(_: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // You can also log the error to an error reporting service
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return (
        <div className="bg-gray-800 text-white h-screen flex flex-col items-center justify-center font-sans">
            <div className="text-center p-8 border border-red-500/50 rounded-lg bg-gray-900 shadow-2xl">
                <h1 className="text-4xl font-bold text-red-500 mb-4">Oops! Something went wrong.</h1>
                <p className="text-lg text-gray-300 mb-6">An unexpected error occurred. Please try refreshing the page.</p>
                <button
                    onClick={() => window.location.reload()}
                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-md transition duration-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
                >
                    Refresh Page
                </button>
            </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
