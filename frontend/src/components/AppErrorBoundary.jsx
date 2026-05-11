import React from "react";

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || "Unexpected application error",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container py-5">
          <div className="empty-state rounded-4 p-4">
            <h2>Frontend crashed while rendering</h2>
            <p className="text-muted mb-2">
              The app hit a runtime error instead of loading normally.
            </p>
            <pre className="mb-0 text-danger small">{this.state.message}</pre>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default AppErrorBoundary;
