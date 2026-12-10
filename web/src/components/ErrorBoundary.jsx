// web/src/components/ErrorBoundary.jsx
// Catches errors thrown while rendering any page below it, so one broken
// component shows a friendly message instead of a blank screen.
// Error boundaries must be class components: React has no hook for this.
import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.reset = this.reset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Log for the developer. Never show the stack trace to the user.
    if (import.meta.env.DEV) {
      console.error("Render error caught by ErrorBoundary:", error, info.componentStack);
    }
  }

  componentDidUpdate(prevProps) {
    // Clear the error when the user navigates somewhere else.
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.reset();
    }
  }

  reset() {
    this.setState({ error: null });
  }

  render() {
    if (this.state.error) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div role="alert" className="mx-auto max-w-xl p-6">
          <h1 className="text-xl font-semibold text-white">Something went wrong</h1>
          <p className="mt-2 text-sm text-zinc-400">
            This page could not be shown. Your scans and account are not affected.
          </p>
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={this.reset}
              className="rounded bg-green-600 px-4 py-2 text-sm font-medium text-white"
            >
              Try again
            </button>
            <a href="/" className="rounded border border-zinc-700 px-4 py-2 text-sm text-zinc-300">
              Go to the home page
            </a>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
