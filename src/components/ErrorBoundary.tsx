import { Component, type ReactNode } from "react";

/** Keeps the tabs usable when one page fails to load or draw. */
export class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="page">
        <h1 className="text-4xl">This page didn’t open</h1>
        <p className="hand mb-5 mt-3 text-xl text-ink-soft">
          Your journal is safe. Check your connection, then reload.
        </p>
        <button
          type="button"
          className="btn"
          onClick={() => window.location.reload()}
        >
          Reload
        </button>
      </div>
    );
  }
}
