import { useEffect } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import {
  Building2,
  LayoutDashboard,
  Workflow,
  BarChart3,
  TrendingUp,
  Layers3,
  FileText,
  FlaskConical,
  HardHat,
  Settings2,
} from 'lucide-react';
import { getDefaultProject } from '../../services/api';
import { useWorkspaceStore } from '../../store/workspaceStore';
import { executeSimulation, stopSimulation } from '../../services/simulationActions';
const links = [
  { path: '/', label: 'Tablero', icon: LayoutDashboard },
  { path: '/configuration', label: 'Actividades (PERT)', icon: Workflow },
  { path: '/simulation', label: 'Simulación Monte Carlo', icon: BarChart3 },
  { path: '/results', label: 'Resultados y riesgo', icon: TrendingUp },
  { path: '/scenarios', label: 'Escenarios', icon: Layers3 },
  { path: '/validation', label: 'Validación estadística', icon: FlaskConical },
  { path: '/report', label: 'Informe', icon: FileText },
];
export function AppLayout() {
  const name = useWorkspaceStore((s) => s.projectName),
    loading = useWorkspaceStore((s) => s.loading),
    configuration = useWorkspaceStore((s) => s.configuration),
    error = useWorkspaceStore((s) => s.error);
  useEffect(() => {
    const controller = new AbortController();
    if (!useWorkspaceStore.getState().configuration)
      getDefaultProject(controller.signal)
        .then((project) => {
          if (!controller.signal.aborted) useWorkspaceStore.getState().loadProject(project);
        })
        .catch(() => {
          if (!controller.signal.aborted)
            useWorkspaceStore.setState({
              error:
                'No pudimos cargar el proyecto. Comprueba tu conexión e inténtalo de nuevo recargando la página.',
            });
        });
    return () => controller.abort();
  }, []);
  return (
    <div className="app-layout">
      <a className="skip-link" href="#main-content">
        Saltar al contenido
      </a>
      <aside className="sidebar">
        <Link className="project-brand" to="/">
          <Building2 size={33} />
          <span>
            Construct<span className="brand-accent">Sim</span>
            <small>Planifica. Simula. Construye.</small>
          </span>
        </Link>
        <nav aria-label="Navegación principal">
          {links.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === '/'}>
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <HardHat size={43} />
          <span>PLANIFICACIÓN DE OBRA</span>
          <strong>
            Anticipa los plazos.
            <br />
            Evalúa el riesgo.
          </strong>
          <p>
            Compara alternativas antes
            <br />
            de empezar a construir.
          </p>
          <small>PERT + Monte Carlo</small>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="project-heading">
            <div className="brand-icon">
              <HardHat size={28} />
            </div>
            <div>
              <h1>Proyecto: {name}</h1>
              <p>Planificación de plazos y riesgo de construcción</p>
            </div>
          </div>
          <div className="header-actions">
            <Link to="/configuration" aria-label="Configurar proyecto" className="icon-button">
              <Settings2 size={19} />
            </Link>
            <button
              className={loading ? 'button-cancel' : 'button-primary'}
              disabled={!configuration}
              onClick={() => (loading ? stopSimulation() : void executeSimulation())}
            >
              {loading ? 'Cancelar cálculo' : 'Ejecutar simulación'}
            </button>
          </div>
        </header>
        {error && (
          <div className="global-error" role="alert">
            {error}
            <button
              onClick={() => useWorkspaceStore.setState({ error: '' })}
              aria-label="Cerrar mensaje"
            >
              ×
            </button>
          </div>
        )}
        <main id="main-content" className="page-content">
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>ConstructSim · Planificación de construcción</span>
          <span>Tiempos en días · Costos en USD</span>
        </footer>
      </div>
    </div>
  );
}
