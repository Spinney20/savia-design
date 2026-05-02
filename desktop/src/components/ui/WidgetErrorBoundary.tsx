import { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
}

/** Compact error boundary for dashboard widgets/charts — renders inline instead of full-page. */
export class WidgetErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[WidgetErrorBoundary]', error.message, info.componentStack);
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-100/80 shadow-glass p-5 flex flex-col items-center justify-center min-h-[200px] gap-3"
          role="alert"
        >
          <AlertTriangle size={24} className="text-gray-300" />
          <p className="text-sm text-gray-400 text-center">
            {this.props.fallbackMessage ?? 'Nu am putut încărca această secțiune.'}
          </p>
          <button
            onClick={this.handleRetry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-500 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <RefreshCw size={12} />
            Reîncearcă
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
