import './App.css';
import { useEffect, useState } from 'react';

const IconCheck = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <path d="M3.5 9l3.5 3.5 7.5-7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);
const IconEdit = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
    <path d="M10.5 2.5l2 2-7 7H3.5v-2l7-7Z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);
const IconTrash = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
    <path d="M2 4h11M5 4V2.5h5V4M3 4l.9 9h7.2l.9-9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);
const IconTasks = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path d="M4 5h12M4 10h8M4 15h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
  </svg>
);
const IconStats = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <rect x="3" y="13" width="3" height="4" rx="1" fill="currentColor"/>
    <rect x="8.5" y="8" width="3" height="9" rx="1" fill="currentColor"/>
    <rect x="14" y="3" width="3" height="14" rx="1" fill="currentColor"/>
  </svg>
);
const IconSearch = () => (
  <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
    <circle cx="7.5" cy="7.5" r="5" stroke="currentColor" strokeWidth="1.5"/>
    <path d="M13 13l-2.2-2.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);
const IconPlus = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
    <path d="M11 4v14M4 11h14" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"/>
  </svg>
);
const IconX = () => (
  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
    <path d="M1.5 1.5l10 10M11.5 1.5l-10 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
  </svg>
);
const IconCalendar = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
    <rect x="1" y="2" width="10" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
    <path d="M1 5h10M4 1v2M8 1v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
  </svg>
);
const IconAlert = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
    <path d="M13 3L24 22H2L13 3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
    <path d="M13 10v6M13 18.5v1" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

function App() {
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [prioridad, setPrioridad] = useState('media');
  const [fechaVencimiento, setFechaVencimiento] = useState('');
  const [todos, setTodos] = useState([]);
  const [filtroEstado, setFiltroEstado] = useState('todas');
  const [filtroPrioridad, setFiltroPrioridad] = useState('todas');
  const [busqueda, setBusqueda] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [todoToDelete, setTodoToDelete] = useState(null);
  const [editando, setEditando] = useState(null);
  const [vistaActual, setVistaActual] = useState('tareas');

  const showNotification = (message, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 4000);
  };

  useEffect(() => {
    const cargarTodos = async () => {
      try {
        const response = await fetch('http://localhost:3000/todos');
        const data = await response.json();
        setTodos(data);
      } catch {
        showNotification('Error al cargar las tareas', 'error');
      }
    };
    cargarTodos();
  }, []);

  const limpiarFormulario = () => {
    setTitulo(''); setDescripcion(''); setPrioridad('media');
    setFechaVencimiento(''); setEditando(null);
  };

  const guardarTodo = async (e) => {
    e.preventDefault();
    const payload = { titulo, descripcion, prioridad, fecha_vencimiento: fechaVencimiento || null };

    if (editando !== null) {
      try {
        const response = await fetch(`http://localhost:3000/todos/${editando}`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (response.ok) {
          setTodos(prev => prev.map(t => t.id === editando
            ? { ...t, titulo, descripcion, prioridad, fecha_vencimiento: fechaVencimiento || null } : t
          ));
          showNotification('Tarea actualizada exitosamente', 'success');
          limpiarFormulario();
        } else {
          const err = await response.json().catch(() => ({}));
          showNotification(err.error || 'Error al actualizar', 'error');
        }
      } catch { showNotification('Error de conexión al actualizar', 'error'); }
    } else {
      try {
        const response = await fetch('http://localhost:3000/todos', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (response.ok) {
          setTodos(prev => [data, ...prev]);
          showNotification('Tarea creada exitosamente', 'success');
          limpiarFormulario();
        } else { showNotification(data.error || 'Error al crear tarea', 'error'); }
      } catch { showNotification('Error de conexión al guardar', 'error'); }
    }
  };

  const toggleTodo = async (id) => {
    try {
      const response = await fetch(`http://localhost:3000/todos/${id}/toggle`, { method: 'PATCH' });
      const data = await response.json();
      if (response.ok)
        setTodos(prev => prev.map(t => t.id === id ? { ...t, completada: data.completada ? 1 : 0 } : t));
    } catch { showNotification('Error al cambiar estado', 'error'); }
  };

  const editarTodo = (todo) => {
    setTitulo(todo.titulo);
    setDescripcion(todo.descripcion || '');
    setPrioridad(todo.prioridad || 'media');
    setFechaVencimiento(todo.fecha_vencimiento ? String(todo.fecha_vencimiento).split('T')[0] : '');
    setEditando(todo.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const abrirModalEliminar = (todo) => { setTodoToDelete(todo); setShowDeleteModal(true); };
  const cerrarModal = () => { setShowDeleteModal(false); setTodoToDelete(null); };

  const confirmarEliminacion = async () => {
    if (!todoToDelete) return;
    try {
      const response = await fetch(`http://localhost:3000/todos/${todoToDelete.id}`, { method: 'DELETE' });
      if (response.ok) {
        setTodos(prev => prev.filter(t => t.id !== todoToDelete.id));
        if (editando === todoToDelete.id) limpiarFormulario();
        showNotification('Tarea eliminada exitosamente', 'success');
      } else {
        const err = await response.json().catch(() => ({}));
        showNotification(err.error || 'Error al eliminar', 'error');
      }
    } catch { showNotification('Error de conexión al eliminar', 'error'); }
    cerrarModal();
  };

  const hoy = new Date().toISOString().split('T')[0];
  const estaVencida = (todo) => {
    if (!todo.fecha_vencimiento || todo.completada) return false;
    return String(todo.fecha_vencimiento).split('T')[0] < hoy;
  };
  const formatFecha = (fecha) =>
    new Date(fecha).toLocaleDateString('es-CO', { timeZone: 'UTC', day: '2-digit', month: 'short', year: 'numeric' });

  const todosFiltrados = todos.filter(todo => {
    const matchEstado =
      filtroEstado === 'todas' ||
      (filtroEstado === 'pendientes' && !todo.completada) ||
      (filtroEstado === 'completadas' && todo.completada);
    const matchPrioridad = filtroPrioridad === 'todas' || todo.prioridad === filtroPrioridad;
    const matchBusqueda =
      todo.titulo.toLowerCase().includes(busqueda.toLowerCase()) ||
      (todo.descripcion || '').toLowerCase().includes(busqueda.toLowerCase());
    return matchEstado && matchPrioridad && matchBusqueda;
  });

  const totalTodos = todos.length;
  const completadas = todos.filter(t => t.completada).length;
  const pendientes = todos.filter(t => !t.completada).length;
  const altaPrioridad = todos.filter(t => t.prioridad === 'alta' && !t.completada).length;
  const vencidas = todos.filter(t => estaVencida(t)).length;
  const tasaCompletado = totalTodos > 0 ? ((completadas / totalTodos) * 100).toFixed(0) : 0;
  const porPrioridad = {
    alta: todos.filter(t => t.prioridad === 'alta').length,
    media: todos.filter(t => t.prioridad === 'media').length,
    baja: todos.filter(t => t.prioridad === 'baja').length,
  };

  return (
    <div className="app">

      {/* ── SIDEBAR (desktop) ── */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M3 9l4 4 8-7" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="brand-name">Tareas</span>
        </div>

        <nav className="sidebar-nav">
          <button
            className={`nav-btn${vistaActual === 'tareas' ? ' nav-btn--active' : ''}`}
            onClick={() => setVistaActual('tareas')}
          >
            <IconTasks />
            <span>Mis Tareas</span>
            {pendientes > 0 && <span className="nav-badge">{pendientes}</span>}
          </button>
          <button
            className={`nav-btn${vistaActual === 'estadisticas' ? ' nav-btn--active' : ''}`}
            onClick={() => setVistaActual('estadisticas')}
          >
            <IconStats />
            <span>Estadísticas</span>
          </button>
        </nav>

        <div className="sidebar-summary">
          <div className="summary-item">
            <span className="summary-num">{pendientes}</span>
            <span className="summary-label">Pendientes</span>
          </div>
          <div className="summary-divider" />
          <div className="summary-item">
            <span className="summary-num summary-num--green">{completadas}</span>
            <span className="summary-label">Listas</span>
          </div>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main className="main">

        {/* ══ VISTA TAREAS ══ */}
        {vistaActual === 'tareas' && (
          <div className="view">
            <header className="view-header">
              <div>
                <h1 className="view-title">Mis Tareas</h1>
                <p className="view-sub">{completadas} de {totalTodos} completadas</p>
              </div>
              {pendientes > 0 && (
                <div className="header-chip">
                  {pendientes} pendiente{pendientes !== 1 ? 's' : ''}
                </div>
              )}
            </header>

            {/* FORMULARIO */}
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">{editando ? 'Editar tarea' : 'Nueva tarea'}</h2>
                {editando && <span className="editing-badge">Editando</span>}
              </div>
              <form className="form" onSubmit={guardarTodo}>
                <div className="field">
                  <label className="field-label">Título *</label>
                  <input
                    className="field-input"
                    type="text"
                    value={titulo}
                    onChange={e => setTitulo(e.target.value)}
                    placeholder="¿Qué necesitas hacer?"
                    required
                  />
                </div>
                <div className="field">
                  <label className="field-label">Descripción</label>
                  <textarea
                    className="field-input field-textarea"
                    value={descripcion}
                    onChange={e => setDescripcion(e.target.value)}
                    placeholder="Detalles opcionales..."
                    rows={3}
                  />
                </div>
                <div className="form-row">
                  <div className="field">
                    <label className="field-label">Prioridad</label>
                    <select
                      className="field-input"
                      value={prioridad}
                      onChange={e => setPrioridad(e.target.value)}
                    >
                      <option value="alta">🔴 Alta</option>
                      <option value="media">🟡 Media</option>
                      <option value="baja">🟢 Baja</option>
                    </select>
                  </div>
                  <div className="field">
                    <label className="field-label">Fecha límite</label>
                    <input
                      className="field-input"
                      type="date"
                      value={fechaVencimiento}
                      onChange={e => setFechaVencimiento(e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn--primary">
                    <IconCheck />
                    {editando ? 'Actualizar' : 'Agregar tarea'}
                  </button>
                  <button type="button" className="btn btn--ghost" onClick={limpiarFormulario}>
                    <IconX />
                    Cancelar
                  </button>
                </div>
              </form>
            </div>

            {/* FILTROS */}
            <div className="filters">
              <div className="chip-row">
                {[
                  { key: 'todas', label: 'Todas', count: totalTodos },
                  { key: 'pendientes', label: 'Pendientes', count: pendientes },
                  { key: 'completadas', label: 'Listas', count: completadas },
                ].map(({ key, label, count }) => (
                  <button
                    key={key}
                    className={`chip${filtroEstado === key ? ' chip--active' : ''}`}
                    onClick={() => setFiltroEstado(key)}
                  >
                    {label}
                    <span className="chip-num">{count}</span>
                  </button>
                ))}
              </div>
              <div className="chip-row">
                {[
                  { key: 'todas', label: 'Todas' },
                  { key: 'alta', label: 'Alta' },
                  { key: 'media', label: 'Media' },
                  { key: 'baja', label: 'Baja' },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    className={`chip chip--p-${key}${filtroPrioridad === key ? ' chip--active' : ''}`}
                    onClick={() => setFiltroPrioridad(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* BÚSQUEDA */}
            <div className="search-wrap">
              <span className="search-ico"><IconSearch /></span>
              <input
                className="search-input"
                type="text"
                placeholder="Buscar tareas..."
                value={busqueda}
                onChange={e => setBusqueda(e.target.value)}
              />
              {busqueda && (
                <button className="search-clear" onClick={() => setBusqueda('')} aria-label="Limpiar">
                  <IconX />
                </button>
              )}
            </div>

            {/* LISTA */}
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Lista de tareas</h2>
                <span className="count-chip">{todosFiltrados.length} tareas</span>
              </div>

              {todosFiltrados.length === 0 ? (
                <div className="empty">
                  <div className="empty-icon">
                    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                      <circle cx="14" cy="14" r="11" stroke="currentColor" strokeWidth="1.5"/>
                      <path d="M9 14l3.5 3.5L19 9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <p className="empty-title">Sin resultados</p>
                  <p className="empty-sub">
                    {busqueda || filtroEstado !== 'todas' || filtroPrioridad !== 'todas'
                      ? 'Prueba con otros filtros'
                      : '¡Agrega tu primera tarea arriba!'}
                  </p>
                </div>
              ) : (
                <ul className="todo-list">
                  {todosFiltrados.map((todo, i) => (
                    <li
                      key={todo.id}
                      className={`todo-item strip--${todo.prioridad}${todo.completada ? ' todo--done' : ''}${estaVencida(todo) ? ' todo--overdue' : ''}`}
                      style={{ '--i': i }}
                    >
                      <button
                        className={`todo-check${todo.completada ? ' todo-check--done' : ''}`}
                        onClick={() => toggleTodo(todo.id)}
                        aria-label={todo.completada ? 'Marcar como pendiente' : 'Marcar como completada'}
                      >
                        {todo.completada && <IconCheck />}
                      </button>

                      <div className="todo-body">
                        <span className="todo-title">{todo.titulo}</span>
                        {todo.descripcion && (
                          <span className="todo-desc">{todo.descripcion}</span>
                        )}
                        <div className="todo-meta">
                          <span className={`p-tag p-tag--${todo.prioridad}`}>{todo.prioridad}</span>
                          {todo.fecha_vencimiento && (
                            <span className={`due${estaVencida(todo) ? ' due--over' : ''}`}>
                              <IconCalendar />
                              {estaVencida(todo) ? 'Vencida: ' : ''}{formatFecha(todo.fecha_vencimiento)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="todo-actions">
                        <button className="icon-btn icon-btn--edit" onClick={() => editarTodo(todo)} aria-label="Editar">
                          <IconEdit />
                        </button>
                        <button className="icon-btn icon-btn--del" onClick={() => abrirModalEliminar(todo)} aria-label="Eliminar">
                          <IconTrash />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* ══ VISTA ESTADÍSTICAS ══ */}
        {vistaActual === 'estadisticas' && (
          <div className="view">
            <header className="view-header">
              <div>
                <h1 className="view-title">Estadísticas</h1>
                <p className="view-sub">Tu productividad</p>
              </div>
              <div className="header-chip header-chip--green">{tasaCompletado}% listo</div>
            </header>

            <div className="stats-grid">
              {[
                { label: 'Total', value: totalTodos, color: 'blue',
                  icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M4 5h12M4 10h9M4 15h11" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg> },
                { label: 'Completadas', value: completadas, color: 'green',
                  icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5"/><path d="M6.5 10l2.5 2.5 4.5-4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg> },
                { label: 'Pendientes', value: pendientes, color: 'violet',
                  icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3.5 2"/></svg> },
                { label: 'Alta prioridad', value: altaPrioridad, color: 'orange',
                  icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M10 3l2 5h5l-4 3 1.5 5L10 13l-4.5 3L7 11 3 8h5L10 3Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/></svg> },
                { label: 'Vencidas', value: vencidas, color: 'red',
                  icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.5"/><path d="M10 7v3.5l2.5 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg> },
                { label: 'Completado', value: `${tasaCompletado}%`, color: 'teal',
                  icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M4 15l3.5-4.5 3.5 2.5 4-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg> },
              ].map(({ label, value, color, icon }) => (
                <div key={label} className={`stat-card stat--${color}`}>
                  <div className="stat-icon">{icon}</div>
                  <div className="stat-val">{value}</div>
                  <div className="stat-label">{label}</div>
                </div>
              ))}
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Progreso general</h2>
                <span className="count-chip count-chip--green">{tasaCompletado}%</span>
              </div>
              <div className="prog-track">
                <div className="prog-fill" style={{ width: `${tasaCompletado}%` }} />
              </div>
              <div className="prog-labels">
                <span>{completadas} completadas</span>
                <span>{pendientes} pendientes</span>
              </div>
            </div>

            <div className="charts-grid">
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Por estado</h2>
                </div>
                <div className="chart">
                  {[
                    { label: 'Completadas', value: completadas, cls: 'bar--green' },
                    { label: 'Pendientes', value: pendientes, cls: 'bar--violet' },
                  ].map(({ label, value, cls }) => (
                    <div key={label} className="bar-row">
                      <div className="bar-meta">
                        <span>{label}</span>
                        <span className="bar-num">{value}</span>
                      </div>
                      <div className="bar-track">
                        <div className={`bar-fill ${cls}`} style={{ width: totalTodos > 0 ? `${(value / totalTodos) * 100}%` : '0%' }}>
                          {totalTodos > 0 && value > 0 && (
                            <span className="bar-pct">{((value / totalTodos) * 100).toFixed(0)}%</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Por prioridad</h2>
                </div>
                <div className="chart">
                  {[
                    { key: 'alta', label: 'Alta', cls: 'bar--red' },
                    { key: 'media', label: 'Media', cls: 'bar--amber' },
                    { key: 'baja', label: 'Baja', cls: 'bar--green' },
                  ].map(({ key, label, cls }) => (
                    <div key={key} className="bar-row">
                      <div className="bar-meta">
                        <span>{label}</span>
                        <span className="bar-num">{porPrioridad[key]}</span>
                      </div>
                      <div className="bar-track">
                        <div className={`bar-fill ${cls}`} style={{ width: totalTodos > 0 ? `${(porPrioridad[key] / totalTodos) * 100}%` : '0%' }}>
                          {totalTodos > 0 && porPrioridad[key] > 0 && (
                            <span className="bar-pct">{((porPrioridad[key] / totalTodos) * 100).toFixed(0)}%</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ── BOTTOM NAV (mobile) ── */}
      <nav className="bottom-nav">
        <button
          className={`bnav-btn${vistaActual === 'tareas' ? ' bnav-btn--active' : ''}`}
          onClick={() => setVistaActual('tareas')}
        >
          <IconTasks />
          <span>Tareas</span>
          {pendientes > 0 && <span className="bnav-badge">{pendientes}</span>}
        </button>
        <button
          className={`bnav-btn${vistaActual === 'estadisticas' ? ' bnav-btn--active' : ''}`}
          onClick={() => setVistaActual('estadisticas')}
        >
          <IconStats />
          <span>Stats</span>
        </button>
      </nav>

      {/* ── FAB (mobile) ── */}
      {vistaActual === 'tareas' && (
        <button
          className="fab"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Ir al formulario"
        >
          <IconPlus />
        </button>
      )}

      {/* ── TOASTS ── */}
      <div className="toast-stack">
        {notifications.map(n => (
          <div key={n.id} className={`toast toast--${n.type}`}>
            <span className="toast-dot" />
            <span>{n.message}</span>
          </div>
        ))}
      </div>

      {/* ── MODAL ── */}
      {showDeleteModal && todoToDelete && (
        <div className="overlay" onClick={cerrarModal}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-icon">
              <IconAlert />
            </div>
            <h2 className="modal-title">Eliminar tarea</h2>
            <p className="modal-desc">¿Estás seguro de que deseas eliminar esta tarea?</p>
            <div className="modal-preview">
              <strong>{todoToDelete.titulo}</strong>
              {todoToDelete.descripcion && <span>{todoToDelete.descripcion}</span>}
            </div>
            <p className="modal-warn">Esta acción no se puede deshacer.</p>
            <div className="modal-actions">
              <button className="btn btn--ghost btn--full" onClick={cerrarModal}>Cancelar</button>
              <button className="btn btn--danger btn--full" onClick={confirmarEliminacion}>
                <IconTrash />
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
