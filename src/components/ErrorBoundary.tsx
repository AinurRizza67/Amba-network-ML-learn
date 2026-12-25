import { Component, type ReactNode } from 'react';
import { useText } from '../i18n/ui';

function ErrorMessage() {
  const { ui } = useText();
  return (
    <main className="page" id="content">
      <h1>{ui('errorTitle')}</h1>
      <p>{ui('errorText')}</p>
      <button type="button" className="primary" onClick={() => window.location.reload()}>
        {ui('reload')}
      </button>
    </main>
  );
}

interface Props {
  readonly children: ReactNode;
  readonly quiet?: boolean;
}

export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return this.props.quiet ? null : <ErrorMessage />;
  }
}
