import { Component } from 'react';

/**
 * Keeps a render error inside the studio instead of blanking the whole page:
 * the workspace chrome stays usable and the user can reload the app.
 */
export default class StudioErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { failed: true, message: String(error?.message || 'Something went wrong.') };
  }

  componentDidCatch(error) {
    console.error('AI studio crashed', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="grid min-h-[100dvh] place-items-center bg-page px-6 text-ink">
        <div className="max-w-sm rounded-2xl border border-line bg-surface-2 p-6 text-center">
          <p className="text-[14px] font-semibold">The studio hit an error</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-ink-2">{this.state.message}</p>
          <div className="mt-4 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-full bg-[#6f5bff] px-3.5 py-1.5 text-[12px] font-semibold text-white transition hover:brightness-110"
            >
              Reload the studio
            </button>
            <a href="/ai" className="text-[12px] font-semibold text-primary hover:underline">
              Back to AI builder
            </a>
          </div>
        </div>
      </div>
    );
  }
}
