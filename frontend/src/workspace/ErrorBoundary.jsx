import React from "react";
export default class ErrorBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <main className="loading-state">
          <h1>Let’s reopen your workspace</h1>
          <p>
            This screen didn’t finish loading. Your saved campus records are
            still in the database.
          </p>
          <button
            className="button primary"
            onClick={() => window.location.reload()}
          >
            Reopen EduManage
          </button>
        </main>
      );
    return this.props.children;
  }
}
