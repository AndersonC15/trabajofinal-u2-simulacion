import { Component } from 'react';
import type { ReactNode } from 'react';

export class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p role="alert">
        No se pudo iniciar WebGL. La navegación y el análisis estadístico siguen disponibles.
      </p>
    ) : (
      this.props.children
    );
  }
}
