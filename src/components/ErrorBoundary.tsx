import React from "react";

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || "Unexpected application error." };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBF4EE] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#FFFDFB] rounded-3xl border border-[#E7D2C3] p-6 space-y-3 text-center">
            <h1 className="font-serif text-2xl font-semibold text-[#281A19]">
              Something went wrong
            </h1>
            <p className="text-xs text-[#75483A] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 rounded-2xl warm-gradient-cta text-white text-xs font-semibold"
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
