import React from 'react';
import { reportError } from '@/lib/logger';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    reportError('[error-boundary] beklenmeyen uygulama hatası', { error, info });
  }

  handleReload = () => {
    this.setState({ error: null });
    window.location.reload();
  };

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
            <h1 className="text-xl font-bold text-slate-800 mb-2">Bir şeyler ters gitti</h1>
            <p className="text-sm text-slate-500 mb-4">
              Uygulama beklenmedik bir hatayla karşılaştı. Sayfayı yenileyerek tekrar deneyebilirsiniz.
            </p>
            {import.meta.env.DEV && (
              <pre className="text-xs bg-slate-100 rounded p-3 overflow-auto max-h-40 mb-4 text-red-700">
                {String(this.state.error?.stack || this.state.error)}
              </pre>
            )}
            <button
              onClick={this.handleReload}
              className="w-full bg-slate-800 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-slate-900 transition-colors"
            >
              Sayfayı Yenile
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
