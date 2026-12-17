import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected rendering error.' };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Kept local with no telemetry
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 max-w-lg mx-auto my-8 rounded-xl border border-[var(--l3d-error-border)] bg-[var(--l3d-error-soft)] text-[var(--l3d-ink)] space-y-3">
          <h2 className="text-lg font-semibold m-0">
            {this.props.fallbackTitle ?? 'Something went wrong'}
          </h2>
          <p className="text-sm text-[var(--l3d-ink-secondary)] m-0">{this.state.message}</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="min-h-[48px] px-4 rounded-lg bg-[var(--l3d-primary)] text-[var(--l3d-primary-ink)] font-semibold text-sm"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={() => {
                window.location.hash = '#/lesson/01a';
                window.location.reload();
              }}
              className="min-h-[48px] px-4 rounded-lg border border-[var(--l3d-border)] bg-[var(--l3d-surface)] text-[var(--l3d-ink)] font-semibold text-sm"
            >
              Reload first lesson
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
