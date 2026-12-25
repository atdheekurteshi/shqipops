import { Component, type ReactNode } from 'react';

// Without this, a page that fails to load or crashes leaves a blank screen. A page can fail to load after a
// new version is deployed, because its old file is gone; reloading fetches the new one.
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  declare props: Readonly<{ children: ReactNode }>;
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-8 text-center">
        <p>Kjo faqe nuk mund të hapej. / This page could not be opened.</p>
        <button type="button" onClick={() => window.location.reload()} className="min-h-[44px] px-6 py-2.5 rounded-xl bg-white text-zinc-950 font-bold">Rifresko / Reload</button>
      </div>
    );
  }
}
