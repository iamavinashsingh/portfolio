import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleReload = () => {
    window.location.reload();
  };

  handleHome = () => {
    this.setState({ hasError: false });
    window.location.assign("/");
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <section className="min-h-screen bg-black text-[#f5f5f5] px-6 md:px-10 flex flex-col items-start justify-center gap-6">
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-white/60">
          Recovery // Connection Interrupted
        </span>
        <h1 className="font-display text-5xl sm:text-7xl font-bold uppercase tracking-tighter leading-[0.88]">
          Something Went Wrong
        </h1>
        <p className="font-sans text-sm sm:text-base text-white/75 max-w-lg leading-relaxed">
          A page module failed to load — usually from a brief network drop or a
          fresh deploy. Reload to recover cleanly.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={this.handleReload}
            className="px-6 py-3 rounded-full bg-white text-black font-mono text-xs font-bold uppercase tracking-widest hover:bg-neutral-200 transition-colors"
          >
            Reload Page
          </button>
          <button
            type="button"
            onClick={this.handleHome}
            className="px-6 py-3 rounded-full border border-white/30 text-white font-mono text-xs font-bold uppercase tracking-widest hover:border-white hover:bg-white hover:text-black transition-colors"
          >
            Back Home
          </button>
        </div>
      </section>
    );
  }
}

export default ErrorBoundary;
