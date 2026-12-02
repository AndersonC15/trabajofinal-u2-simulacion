import { useBackendHealth } from '../hooks/useBackendHealth';

export function BackendStatus() {
  const status = useBackendHealth();
  const messages = {
    loading: 'Comprobando conexión con la API…',
    ready: 'API disponible.',
    unavailable: 'API no disponible. Comprueba que el backend esté iniciado y recarga la página.',
  };

  return (
    <p className={`backend-status backend-status--${status}`} role="status">
      {messages[status]}
    </p>
  );
}
