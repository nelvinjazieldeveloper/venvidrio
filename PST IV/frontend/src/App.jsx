import React, { useState, useEffect } from 'react';
import { 
  HashRouter as Router, 
  Routes, 
  Route, 
  Navigate, 
  NavLink 
} from 'react-router-dom';
import { 
  Flame, LogOut, Settings, Database, TrendingUp, Search, 
  Octagon, Cpu, Package, AlertCircle, Users, RefreshCw, 
  Pencil, Trash2, PlusCircle, Wrench, ExternalLink,
  Sun, Moon, Download, FileText, X, Clock, AlertTriangle, CheckCircle2,
  Bot
} from 'lucide-react';
import ChatbotPage from './ChatbotPage';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/PHP';

// --- UTILIDAD: EXPORTACIÓN A CSV ---
const handleExportCSV = (filename, data, columns) => {
  if (!data || data.length === 0) {
    alert('No hay datos disponibles para exportar.');
    return;
  }

  const headers = columns.map(c => c.label);
  const fields = columns.map(c => c.name);

  const csvRows = [];
  // Fila de cabecera
  csvRows.push(headers.map(h => `"${String(h).replace(/"/g, '""')}"`).join(','));

  // Filas de datos
  data.forEach(row => {
    const values = fields.map(field => {
      let val = row[field];
      if (val === null || val === undefined) {
        return '""';
      }
      return `"${String(val).replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
    });
    csvRows.push(values.join(','));
  });

  const csvContent = csvRows.join('\n');
  const blob = new Blob(["\uFEFF" + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// --- COMPONENTE: ENCABEZADO DE PÁGINA CON ESTADO DEL SERVIDOR Y TEMA ---
function PageHeader({ title, description, serverStatus, theme, toggleTheme }) {
  return (
    <header className="page-header-custom" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: '1px solid var(--border)', paddingBottom: '1.25rem' }}>
      <div>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{title}</h1>
        {description && <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>{description}</p>}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <button 
          onClick={toggleTheme} 
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: 'var(--text-primary)',
            transition: 'var(--transition-smooth)'
          }}
          title={theme === 'dark' ? "Modo Claro" : "Modo Oscuro"}
          className="btn-theme-toggle"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}

// --- COMPONENTE: BARRA DE NAVEGACIÓN LATERAL FLOTANTE (SIDEBAR) ---
function Sidebar({ currentUser, onLogout }) {
  const isAdmin = currentUser?.rol === 'Administrador';

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <Flame size={24} className="header-flame" />
        <span className="brand-text">Venvidrio</span>
      </div>
      
      <div className="sidebar-menu">
        <div className="menu-section-title">Operaciones</div>
        <NavLink to="/" className="sidebar-link">
          <Flame size={18} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/produccion" className="sidebar-link">
          <TrendingUp size={18} />
          <span>Producción</span>
        </NavLink>
        <NavLink to="/inspecciones" className="sidebar-link">
          <Search size={18} />
          <span>Inspecciones</span>
        </NavLink>
        <NavLink to="/paradas" className="sidebar-link">
          <Octagon size={18} />
          <span>Paradas</span>
        </NavLink>
        <NavLink to="/molderia" className="sidebar-link">
          <Settings size={18} />
          <span>Moldería</span>
        </NavLink>
        <NavLink to="/asistente" className="sidebar-link">
          <Bot size={18} />
          <span>Asistente IA</span>
        </NavLink>

        {isAdmin && (
          <>
            <div className="menu-section-title">Administración</div>
            <NavLink to="/usuarios" className="sidebar-link">
              <Users size={18} />
              <span>Usuarios</span>
            </NavLink>
            <NavLink to="/turnos" className="sidebar-link">
              <RefreshCw size={18} />
              <span>Turnos</span>
            </NavLink>
            <NavLink to="/grupos" className="sidebar-link">
              <Users size={18} />
              <span>Grupos</span>
            </NavLink>
            <NavLink to="/maquinas" className="sidebar-link">
              <Cpu size={18} />
              <span>Máquinas</span>
            </NavLink>
            
            <div className="menu-section-title">Catálogos</div>
            <NavLink to="/productos" className="sidebar-link">
              <Package size={18} />
              <span>Productos</span>
            </NavLink>
            <NavLink to="/defectos" className="sidebar-link">
              <AlertCircle size={18} />
              <span>Defectos</span>
            </NavLink>
            <NavLink to="/inspectores" className="sidebar-link">
              <Users size={18} />
              <span>Inspector</span>
            </NavLink>
            <NavLink to="/moldes" className="sidebar-link">
              <Settings size={18} />
              <span>Moldes</span>
            </NavLink>
            <NavLink to="/premoldes" className="sidebar-link">
              <Settings size={18} />
              <span>Premoldes</span>
            </NavLink>
            <NavLink to="/instalacion-moldes" className="sidebar-link">
              <Settings size={18} />
              <span>Instalación de Moldes</span>
            </NavLink>
            <NavLink to="/tipos-paradas" className="sidebar-link">
              <Wrench size={18} />
              <span>Tipos Parada</span>
            </NavLink>
          </>
        )}
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-user-badge">
          <div className="user-avatar">
            {currentUser?.nombre ? currentUser.nombre[0].toUpperCase() : 'U'}
          </div>
          <div className="user-details">
            <div className="user-name" style={{ fontWeight: 600, fontSize: '0.85rem' }}>{currentUser?.nombre} {currentUser?.apellido}</div>
            <div className="user-role" style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 700 }}>{currentUser?.rol}</div>
          </div>
        </div>
        <button className="sidebar-logout-btn" onClick={onLogout} title="Cerrar Sesión">
          <LogOut size={16} />
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </div>
  );
}

// --- UTILIDAD: RANGOS DE FECHA PREMARCADOS (Hoy, Esta Semana, Este Mes, Este Año) ---
function formatDateLocal(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function calcularRangoPreset(preset) {
  const hoy = new Date();
  const hastaStr = formatDateLocal(hoy);
  let desde = new Date(hoy);

  if (preset === 'semana') {
    const diaSemana = desde.getDay(); // 0 = domingo, 1 = lunes, ...
    const diasDesdeElLunes = diaSemana === 0 ? 6 : diaSemana - 1;
    desde.setDate(desde.getDate() - diasDesdeElLunes);
  } else if (preset === 'mes') {
    desde = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  } else if (preset === 'anio') {
    desde = new Date(hoy.getFullYear(), 0, 1);
  }
  // 'hoy' usa la fecha actual tal cual

  return { desde: formatDateLocal(desde), hasta: hastaStr };
}

// --- UTILIDAD: DETERMINAR EL TURNO VIGENTE SEGÚN LA HORA ACTUAL O DEL SERVIDOR ---
// Compara la hora de referencia contra el rango [hora_inicio, hora_fin) de cada turno,
// soportando turnos que cruzan la medianoche (ej. Turno C: 22:00 - 06:00).
function determinarTurnoActual(turnos = [], fechaReferencia = new Date()) {
  if (!turnos || turnos.length === 0) return null;
  const ahora = fechaReferencia instanceof Date ? fechaReferencia : new Date(fechaReferencia);
  const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
  const aMinutos = (horaStr) => {
    const [h, m] = (horaStr || '0:0').split(':').map(Number);
    return h * 60 + m;
  };
  const match = turnos.find(t => {
    const inicio = aMinutos(t.hora_inicio);
    const fin = aMinutos(t.hora_fin);
    if (inicio === fin) return true;
    if (inicio < fin) return minutosActuales >= inicio && minutosActuales < fin;
    return minutosActuales >= inicio || minutosActuales < fin;
  });
  return match ? match.id_turno : null;
}

// --- UTILIDAD: CLASIFICACIÓN DEL ESTADO DEL TURNO (ACTUAL / PASADO / FUTURO) ---
function getEstadoTurno(turno, fechaOperacion, serverNow = new Date(), allTurnos = []) {
  if (!turno || !fechaOperacion) {
    return { status: 'UNKNOWN', label: '', isPast: false, isCurrent: false, isFuture: false };
  }
  const ahora = serverNow instanceof Date ? serverNow : new Date(serverNow);
  const hoyStr = formatDateLocal(ahora);

  // 1. Fechas anteriores a la actual del servidor -> todos sus turnos ya concluyeron (pasados)
  if (fechaOperacion < hoyStr) {
    return {
      status: 'PAST',
      label: 'Turno Pasado',
      isPast: true,
      isCurrent: false,
      isFuture: false
    };
  }

  // 2. Fechas posteriores a la actual del servidor -> fechas futuras no permitidas
  if (fechaOperacion > hoyStr) {
    return {
      status: 'FUTURE',
      label: 'Fecha Futura (No permitido)',
      isPast: false,
      isCurrent: false,
      isFuture: true
    };
  }

  // 3. Fecha de operación coincide con la fecha de hoy del servidor:
  const idTurnoActual = determinarTurnoActual(allTurnos, ahora);
  if (String(turno.id_turno) === String(idTurnoActual)) {
    return {
      status: 'CURRENT',
      label: 'Turno Actual / Vigente',
      isPast: false,
      isCurrent: true,
      isFuture: false
    };
  }

  const aMinutos = (horaStr) => {
    const [h, m] = (horaStr || '0:0').split(':').map(Number);
    return h * 60 + m;
  };
  const minutosActuales = ahora.getHours() * 60 + ahora.getMinutes();
  const inicio = aMinutos(turno.hora_inicio);
  const fin = aMinutos(turno.hora_fin);

  if (inicio < fin) {
    if (minutosActuales >= fin) {
      return {
        status: 'PAST',
        label: 'Turno Pasado',
        isPast: true,
        isCurrent: false,
        isFuture: false
      };
    } else {
      return {
        status: 'FUTURE',
        label: 'Turno Futuro (No permitido)',
        isPast: false,
        isCurrent: false,
        isFuture: true
      };
    }
  } else {
    // Turno nocturno que cruza la medianoche (ej: 22:00 a 06:00)
    // Si fuera actual ya habría hecho match con idTurnoActual.
    // Como hoy antes de las 22:00 no es actual, es el turno que iniciará esta noche:
    return {
      status: 'FUTURE',
      label: 'Turno Futuro (No permitido)',
      isPast: false,
      isCurrent: false,
      isFuture: true
    };
  }
}


// --- UTILIDAD: CÁLCULO DE INDICADORES DE PRODUCCIÓN (EF, EP, Pérdidas, % Retenido) ---
// Recibe un arreglo de registros de producción (uno o varios) y devuelve los indicadores
// agregados, para poder reutilizar la misma fórmula tanto en el Dashboard general,
// el desglose por día, como en un registro puntual seleccionado en Producción.
function calcularIndicadoresProduccion(registros = []) {
  const totalPaletas = registros.reduce((acc, curr) => acc + (parseFloat(curr.paletas_producidas) || 0), 0);
  const totalGruesasProducidas = registros.reduce((acc, curr) => acc + (parseFloat(curr.gruesas_producidas) || 0), 0);
  const totalGruesasEmpacadas = registros.reduce((acc, curr) => acc + (parseFloat(curr.gruesas_empacadas) || 0), 0);
  const totalGruesasRetenidas = registros.reduce((acc, curr) => acc + (parseFloat(curr.gruesas_retenidas) || 0), 0);

  // Gotas Cortadas Estimadas = Gruesas Producidas * 1.042 (Pérdida técnica nominal de 4.2% en Zona Caliente)
  const gotasCortadasEstimadas = totalGruesasProducidas * 1.042;

  // 1. Eficiencia de Formación (EF)
  const eficienciaFormacion = gotasCortadasEstimadas > 0
    ? ((totalGruesasProducidas / gotasCortadasEstimadas) * 100)
    : 0;

  // 2. Eficiencia de Empaque (EP)
  const eficienciaEmpaque = gotasCortadasEstimadas > 0
    ? ((totalGruesasEmpacadas / gotasCortadasEstimadas) * 100)
    : 0;

  // 3. Pérdidas Totales (Pérdidas)
  const perdidasTotales = Math.max(0, eficienciaFormacion - eficienciaEmpaque);

  // 4. Porcentaje de Retenido
  const porcentajeRetenido = totalGruesasEmpacadas > 0
    ? ((totalGruesasRetenidas / totalGruesasEmpacadas) * 100)
    : 0;

  return {
    totalPaletas,
    totalGruesasProducidas,
    totalGruesasEmpacadas,
    totalGruesasRetenidas,
    eficienciaFormacion,
    eficienciaEmpaque,
    perdidasTotales,
    porcentajeRetenido
  };
}

// --- COMPONENTE: INICIO (KPIs Y DASHBOARD GENERAL) ---
function HomeView({
  produccion,
  grupos = [],
  serverStatus,
  theme,
  toggleTheme,
  secciones = [],
  maquinas = [],
  inspecciones = [],
  detalleInspeccion = []
}) {
  const [hoveredGrupo, setHoveredGrupo] = useState(null);
  const [grupoChartDesde, setGrupoChartDesde] = useState('');
  const [grupoChartHasta, setGrupoChartHasta] = useState('');

  // Cálculos de Producción y Muestreo Operativo (agregado global)
  const {
    totalPaletas,
    totalGruesasEmpacadas,
    eficienciaFormacion,
    eficienciaEmpaque,
    perdidasTotales,
    porcentajeRetenido
  } = calcularIndicadoresProduccion(produccion);

  const inspeccionesConTemperatura = inspecciones.filter(
    inspeccion => inspeccion.temperatura_maquina !== null
      && inspeccion.temperatura_maquina !== undefined
      && inspeccion.temperatura_maquina !== ''
      && Number.isFinite(Number(inspeccion.temperatura_maquina))
  );
  const promedioTemperatura = inspeccionesConTemperatura.length > 0
    ? inspeccionesConTemperatura.reduce((total, inspeccion) => total + Number(inspeccion.temperatura_maquina), 0) / inspeccionesConTemperatura.length
    : null;

  const defectosAgregados = Object.values((detalleInspeccion || []).reduce((acumulado, detalle) => {
    const idDefecto = detalle.id_defecto;
    if (!acumulado[idDefecto]) {
      acumulado[idDefecto] = {
        idDefecto,
        nombre: detalle.defecto_nombre || 'Defecto sin nombre',
        criticidad: detalle.defecto_criticidad || '',
        cantidad: 0
      };
    }
    acumulado[idDefecto].cantidad += Number(detalle.cantidad_detectada) || 0;
    return acumulado;
  }, {})).sort((a, b) => b.cantidad - a.cantidad);
  const defectosConIncidencias = defectosAgregados.slice(0, 4);
  const totalDefectosDetectados = defectosAgregados.reduce((total, defecto) => total + defecto.cantidad, 0);
  const maxDefectosDetectados = defectosConIncidencias[0]?.cantidad || 0;

  // Datos dinámicos para Tendencia Semanal de Eficiencia (agrupados por fecha real)
  const datosTendencia = (() => {
    if (!produccion || produccion.length === 0) return [];
    const porFecha = {};
    produccion.forEach(p => {
      if (!p.fecha) return;
      if (!porFecha[p.fecha]) porFecha[p.fecha] = [];
      porFecha[p.fecha].push(p);
    });
    const fechas = Object.keys(porFecha).sort().slice(-7);
    const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    return fechas.map(f => {
      const ind = calcularIndicadoresProduccion(porFecha[f]);
      const partes = f.split('-');
      const d = new Date(parseInt(partes[0], 10), parseInt(partes[1], 10) - 1, parseInt(partes[2], 10));
      const diaTxt = !isNaN(d.getDay()) ? diasSemana[d.getDay()] : f;
      return {
        fecha: f,
        label: `${diaTxt} ${partes[2]}`,
        ef: Math.min(100, Math.max(0, ind.eficienciaFormacion)),
        ep: Math.min(100, Math.max(0, ind.eficienciaEmpaque))
      };
    });
  })();

  return (
    <>
      <PageHeader 
        title="Dashboard Estadístico" 
        description="Analíticas operacionales e indicadores de eficiencia de Zona Caliente en tiempo real." 
        serverStatus={serverStatus} 
        theme={theme} 
        toggleTheme={toggleTheme} 
      />

      {/* SECCIÓN 1: KPIs PRINCIPALES */}
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* KPI: EFICIENCIA DE FORMACIÓN */}
        <div className="stat-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="stat-title">Eficiencia Formación (EF)</div>
              <div className="stat-value" style={{ color: 'var(--accent-primary)' }}>{eficienciaFormacion.toFixed(1)}%</div>
              <div className="stat-desc">Envases contados en caliente</div>
            </div>
            {/* Círculo de Progreso SVG */}
            <svg width="60" height="60" viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
              <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
              <path className="circle" strokeDasharray={`${eficienciaFormacion.toFixed(1)}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="var(--accent-primary)" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* KPI: EFICIENCIA DE EMPAQUE */}
        <div className="stat-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="stat-title">Eficiencia Empaque (EP)</div>
              <div className="stat-value" style={{ color: 'var(--success)' }}>{eficienciaEmpaque.toFixed(1)}%</div>
              <div className="stat-desc">Envases empacados finales</div>
            </div>
            <svg width="60" height="60" viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
              <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
              <path className="circle" strokeDasharray={`${eficienciaEmpaque.toFixed(1)}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="var(--success)" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* KPI: PÉRDIDAS TOTALES */}
        <div className="stat-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="stat-title">Pérdidas Totales (Mermas)</div>
              <div className="stat-value" style={{ color: perdidasTotales > 5 ? 'var(--danger)' : 'var(--warning)' }}>
                {perdidasTotales.toFixed(1)}%
              </div>
              <div className="stat-desc">Descarte caliente + frío</div>
            </div>
            <svg width="60" height="60" viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
              <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
              <path className="circle" strokeDasharray={`${Math.min(100, perdidasTotales * 5).toFixed(1)}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke={perdidasTotales > 5 ? 'var(--danger)' : 'var(--warning)'} strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        {/* KPI: RETENIDO POR CALIDAD */}
        <div className="stat-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div className="stat-title">Porcentaje Retenido</div>
              <div className="stat-value" style={{ color: porcentajeRetenido > 2 ? 'var(--warning)' : 'var(--text-primary)' }}>
                {porcentajeRetenido.toFixed(2)}%
              </div>
              <div className="stat-desc">Cuarentena / Gruesas empacadas</div>
            </div>
            <svg width="60" height="60" viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)' }}>
              <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
              <path className="circle" strokeDasharray={`${Math.min(100, porcentajeRetenido * 10).toFixed(1)}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="var(--warning)" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
        </div>
      </div>

      {/* SECCIÓN 1.5: COMPARATIVO DE EFICIENCIA POR GRUPO */}
      {grupos.length > 0 && (() => {
        const produccionEnPeriodo = produccion.filter(p => {
          if (grupoChartDesde && p.fecha < grupoChartDesde) return false;
          if (grupoChartHasta && p.fecha > grupoChartHasta) return false;
          return true;
        });
        const statsPorGrupo = grupos.map(g => {
          const registros = produccionEnPeriodo.filter(p => p.id_grupo === g.id_grupo);
          const ind = calcularIndicadoresProduccion(registros);
          return { codigo: g.codigo_grupo, cantidadRegistros: registros.length, ...ind };
        });

        const W = 560, H = 320;
        const marginLeft = 45, marginRight = 20, marginTop = 60, marginBottom = 66;
        const plotW = W - marginLeft - marginRight;
        const plotH = H - marginTop - marginBottom;
        const maxVal = 100;
        const clusterW = plotW / statsPorGrupo.length;
        const barW = Math.min(36, clusterW * 0.22);
        const barGap = 8;
        const yScale = v => marginTop + plotH - (Math.max(0, Math.min(v, maxVal)) / maxVal) * plotH;
        const baseY = marginTop + plotH;

        const aplicarPresetFecha = (preset) => {
          const { desde, hasta } = calcularRangoPreset(preset);
          setGrupoChartDesde(desde);
          setGrupoChartHasta(hasta);
        };
        const presetActivo = (preset) => {
          const { desde, hasta } = calcularRangoPreset(preset);
          return grupoChartDesde === desde && grupoChartHasta === hasta;
        };
        const presets = [
          { key: 'hoy', label: 'Hoy' },
          { key: 'semana', label: 'Esta Semana' },
          { key: 'mes', label: 'Este Mes' },
          { key: 'anio', label: 'Este Año' }
        ];

        return (
          <div className="panel-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
            <div className="panel-header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1rem' }}>
              <h2>Comparativo de Eficiencia por Grupo</h2>
              <div className="filter-row" style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', background: 'rgba(255, 255, 255, 0.02)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {presets.map(p => (
                    <button
                      key={p.key}
                      className={`btn ${presetActivo(p.key) ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ padding: '0.3rem 0.7rem', fontSize: '0.8rem', height: 'auto' }}
                      onClick={() => aplicarPresetFecha(p.key)}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '140px' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Desde:</span>
                  <input type="date" className="form-control" style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', height: 'auto' }} value={grupoChartDesde} onChange={e => setGrupoChartDesde(e.target.value)} />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '140px' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Hasta:</span>
                  <input type="date" className="form-control" style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', height: 'auto' }} value={grupoChartHasta} onChange={e => setGrupoChartHasta(e.target.value)} />
                </div>
                {(grupoChartDesde || grupoChartHasta) && (
                  <button className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', height: 'auto' }} onClick={() => { setGrupoChartDesde(''); setGrupoChartHasta(''); }}>Limpiar</button>
                )}
              </div>
            </div>
            {statsPorGrupo.every(g => g.cantidadRegistros === 0) ? (
              <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                {produccionEnPeriodo.length === 0
                  ? 'No hay registros de producción en el período seleccionado.'
                  : 'Ningún registro de producción tiene un grupo asignado todavía.'}
              </div>
            ) : (
              <>
                <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="300" role="img" aria-label="Comparativo de eficiencia de formación y empaque por grupo">
                  {/* Grilla de referencia */}
                  {[0, 25, 50, 75, 100].map(v => (
                    <g key={v}>
                      <line x1={marginLeft} y1={yScale(v)} x2={W - marginRight} y2={yScale(v)} stroke="rgba(255,255,255,0.06)" strokeDasharray={v === 0 ? '' : '3,3'} />
                      <text x={marginLeft - 8} y={yScale(v) + 3} fill="var(--text-muted)" fontSize="9" textAnchor="end">{v}%</text>
                    </g>
                  ))}

                  {statsPorGrupo.map((g, i) => {
                    const clusterX = marginLeft + i * clusterW + clusterW / 2;
                    const efX = clusterX - barGap / 2 - barW;
                    const epX = clusterX + barGap / 2;
                    const efY = yScale(g.eficienciaFormacion);
                    const epY = yScale(g.eficienciaEmpaque);
                    const isHovered = hoveredGrupo === i;
                    const tooltipCenterX = Math.min(Math.max(clusterX, marginLeft + 66), W - marginRight - 66);
                    const tooltipTop = Math.max(4, Math.min(efY, epY) - 60);

                    return (
                      <g
                        key={g.codigo}
                        onMouseEnter={() => setHoveredGrupo(i)}
                        onMouseLeave={() => setHoveredGrupo(null)}
                        style={{ cursor: 'pointer' }}
                      >
                        {/* Área de detección de hover (toda la columna del grupo) */}
                        <rect x={marginLeft + i * clusterW} y={marginTop} width={clusterW} height={plotH} fill="transparent" />

                        <rect x={efX} y={efY} width={barW} height={Math.max(0, baseY - efY)} rx="4" fill="var(--accent-primary)" opacity={isHovered ? 1 : 0.85} style={{ transition: 'opacity 0.15s' }} />
                        <text x={efX + barW / 2} y={efY - 6} fill="var(--text-secondary)" fontSize="9" textAnchor="middle">{g.eficienciaFormacion.toFixed(0)}%</text>

                        <rect x={epX} y={epY} width={barW} height={Math.max(0, baseY - epY)} rx="4" fill="var(--success)" opacity={isHovered ? 1 : 0.85} style={{ transition: 'opacity 0.15s' }} />
                        <text x={epX + barW / 2} y={epY - 6} fill="var(--text-secondary)" fontSize="9" textAnchor="middle">{g.eficienciaEmpaque.toFixed(0)}%</text>

                        <text x={clusterX} y={baseY + 20} fill="var(--text-primary)" fontSize="11" fontWeight="600" textAnchor="middle">{g.codigo}</text>
                        <text x={clusterX} y={baseY + 34} fill="var(--text-muted)" fontSize="9" textAnchor="middle">{g.cantidadRegistros} registro{g.cantidadRegistros === 1 ? '' : 's'}</text>

                        {isHovered && (
                          <g pointerEvents="none">
                            <rect x={tooltipCenterX - 66} y={tooltipTop} width="132" height="54" rx="6" fill="var(--bg-secondary)" stroke="var(--border)" />
                            <text x={tooltipCenterX} y={tooltipTop + 16} fill="var(--text-primary)" fontSize="10" fontWeight="700" textAnchor="middle">{g.codigo} · {g.cantidadRegistros} reg.</text>
                            <text x={tooltipCenterX} y={tooltipTop + 32} fill="var(--accent-primary)" fontSize="10" textAnchor="middle">Formación: {g.eficienciaFormacion.toFixed(1)}%</text>
                            <text x={tooltipCenterX} y={tooltipTop + 46} fill="var(--success)" fontSize="10" textAnchor="middle">Empaque: {g.eficienciaEmpaque.toFixed(1)}%</text>
                          </g>
                        )}
                      </g>
                    );
                  })}
                </svg>

                <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', marginTop: '0.5rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    <span style={{ display: 'inline-block', width: '10px', height: '10px', backgroundColor: 'var(--accent-primary)', borderRadius: '3px' }}></span> Eficiencia Formación
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    <span style={{ display: 'inline-block', width: '10px', height: '10px', backgroundColor: 'var(--success)', borderRadius: '3px' }}></span> Eficiencia Empaque
                  </span>
                </div>
              </>
            )}
          </div>
        );
      })()}

      {/* SECCIÓN 2: GRÁFICOS Y DETALLES */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>

        {/* GRÁFICO DE TENDENCIA DE EFICIENCIA (Pure SVG) */}
        <div className="panel-card" style={{ padding: '1.5rem' }}>
          <div className="panel-header">
            <h2>Tendencia Semanal de Eficiencia</h2>
          </div>
          {datosTendencia.length === 0 ? (
            <div style={{ height: '220px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem', marginTop: '1rem' }}>
              <TrendingUp size={36} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Sin datos de producción</span>
              <span style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>No hay registros de producción suficientes para calcular la tendencia semanal.</span>
            </div>
          ) : (
            <>
              <div style={{ position: 'relative', height: '220px', marginTop: '1rem' }}>
                <svg viewBox="0 0 500 200" width="100%" height="100%">
                  {/* Grilla de fondo */}
                  <line x1="40" y1="20" x2="480" y2="20" stroke="rgba(255,255,255,0.05)" strokeDasharray="3,3" />
                  <line x1="40" y1="70" x2="480" y2="70" stroke="rgba(255,255,255,0.05)" strokeDasharray="3,3" />
                  <line x1="40" y1="120" x2="480" y2="120" stroke="rgba(255,255,255,0.05)" strokeDasharray="3,3" />
                  <line x1="40" y1="170" x2="480" y2="170" stroke="rgba(255,255,255,0.1)" />

                  {/* Etiquetas Y */}
                  <text x="10" y="25" fill="var(--text-muted)" fontSize="10">100%</text>
                  <text x="10" y="75" fill="var(--text-muted)" fontSize="10">80%</text>
                  <text x="10" y="125" fill="var(--text-muted)" fontSize="10">60%</text>

                  {(() => {
                    const left = 50, right = 470, top = 20, bottom = 170;
                    const plotW = right - left;
                    const plotH = bottom - top;
                    const N = datosTendencia.length;

                    const getX = (i) => N <= 1 ? (left + plotW / 2) : (left + (i / (N - 1)) * plotW);
                    const getY = (val) => bottom - (Math.max(0, Math.min(100, val)) / 100) * plotH;

                    const ptsEF = datosTendencia.map((d, i) => ({ x: getX(i), y: getY(d.ef) }));
                    const ptsEP = datosTendencia.map((d, i) => ({ x: getX(i), y: getY(d.ep) }));

                    const pathEFLine = ptsEF.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`, '');
                    const pathEFArea = `${pathEFLine} L ${ptsEF[N - 1].x.toFixed(1)} ${bottom} L ${ptsEF[0].x.toFixed(1)} ${bottom} Z`;

                    const pathEPLine = ptsEP.reduce((acc, p, i) => `${acc} ${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`, '');
                    const pathEPArea = `${pathEPLine} L ${ptsEP[N - 1].x.toFixed(1)} ${bottom} L ${ptsEP[0].x.toFixed(1)} ${bottom} Z`;

                    return (
                      <>
                        {/* Área y Línea de Formación (EF) */}
                        <path d={pathEFArea} fill="url(#grad-ef)" opacity="0.15" />
                        <path d={pathEFLine} fill="none" stroke="var(--accent-primary)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

                        {/* Área y Línea de Empaque (EP) */}
                        <path d={pathEPArea} fill="url(#grad-ep)" opacity="0.15" />
                        <path d={pathEPLine} fill="none" stroke="var(--success)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                        {/* Nodos destacados */}
                        {ptsEF.map((p, i) => (
                          <circle key={`ef-${i}`} cx={p.x} cy={p.y} r="4" fill="var(--accent-primary)" />
                        ))}
                        {ptsEP.map((p, i) => (
                          <circle key={`ep-${i}`} cx={p.x} cy={p.y} r="3.5" fill="var(--success)" />
                        ))}

                        {/* Etiquetas X */}
                        {datosTendencia.map((d, i) => (
                          <text key={`lbl-${i}`} x={getX(i)} y="190" fill="var(--text-muted)" fontSize="10" textAnchor="middle">{d.label}</text>
                        ))}
                      </>
                    );
                  })()}

                  {/* Definición de degradados */}
                  <defs>
                    <linearGradient id="grad-ef" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent-primary)" />
                      <stop offset="100%" stopColor="var(--accent-primary)" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="grad-ep" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--success)" />
                      <stop offset="100%" stopColor="var(--success)" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', marginTop: '0.75rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  <span style={{ display: 'inline-block', width: '10px', height: '10px', backgroundColor: 'var(--accent-primary)', borderRadius: '50%' }}></span> Eficiencia Formación
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  <span style={{ display: 'inline-block', width: '10px', height: '10px', backgroundColor: 'var(--success)', borderRadius: '50%' }}></span> Eficiencia Empaque
                </span>
              </div>
            </>
          )}
        </div>

        {/* RESUMEN DE INSPECCIONES Y PRODUCCIÓN */}
        <div className="panel-card" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="panel-header">
              <h2>Resumen Operativo</h2>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginTop: '1.5rem', padding: '1rem', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Temperatura Promedio Registrada</div>
                <div style={{ fontSize: '2rem', fontWeight: 700, color: promedioTemperatura !== null ? 'var(--accent-primary)' : 'var(--text-muted)', marginTop: '0.25rem' }}>
                  {promedioTemperatura !== null ? `${promedioTemperatura.toFixed(1)} °C` : '-- °C'}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                  {inspeccionesConTemperatura.length} inspección{inspeccionesConTemperatura.length === 1 ? '' : 'es'} con temperatura
                </div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1.5rem' }}>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.01)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Paletas Producidas</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                {totalPaletas.toLocaleString()}
              </div>
            </div>
            <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.01)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Gruesas Empacadas</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                {totalGruesasEmpacadas.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECCIÓN 3: ESTADO SECCIONES Y DEFECTOS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* MONITOREO DE SECCIONES EN TIEMPO REAL */}
        <div className="panel-card" style={{ padding: '1.5rem' }}>
          <div className="panel-header">
            <h2>Estatus de Secciones de Máquinas IS</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.25rem' }}>
            {secciones.length === 0 ? (
              <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)' }}>No hay secciones configuradas.</div>
            ) : (
              // Agrupar secciones por código de máquina
              Object.entries(
                secciones.reduce((acc, curr) => {
                  const mKey = curr.maquina_codigo || `ID M-${curr.id_maquina}`;
                  if (!acc[mKey]) acc[mKey] = [];
                  acc[mKey].push(curr);
                  return acc;
                }, {})
              ).map(([maqCodigo, maqSecciones]) => (
                <div key={maqCodigo} style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem', last: { borderBottom: 'none' } }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>{maqCodigo}</div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {maqSecciones.map(sec => {
                      let bgStatus = 'var(--success)';
                      if (sec.estado === 'INACTIVA') bgStatus = 'var(--text-muted)';
                      if (sec.estado === 'MANTENIMIENTO') bgStatus = 'var(--warning)';
                      
                      return (
                        <div 
                          key={sec.id_seccion} 
                          title={`Sección ${sec.numero_seccion}: ${sec.estado}`}
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: 'var(--radius-sm)',
                            backgroundColor: 'rgba(255, 255, 255, 0.02)',
                            border: `2px solid ${bgStatus}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.75rem',
                            fontWeight: 'bold',
                            color: bgStatus
                          }}
                        >
                          {sec.numero_seccion}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <span style={{ inlineSize: '8px', blockSize: '8px', borderRadius: '50%', backgroundColor: 'var(--success)', display: 'inline-block' }}></span> Activa
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <span style={{ inlineSize: '8px', blockSize: '8px', borderRadius: '50%', backgroundColor: 'var(--warning)', display: 'inline-block' }}></span> Mantenimiento
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
              <span style={{ inlineSize: '8px', blockSize: '8px', borderRadius: '50%', backgroundColor: 'var(--text-muted)', display: 'inline-block' }}></span> Inactiva
            </span>
          </div>
        </div>

        {/* TOP DEFECTOS DETECTADOS */}
        <div className="panel-card" style={{ padding: '1.5rem' }}>
          <div className="panel-header">
            <h2>Top Defectos de Calidad</h2>
          </div>
          
          {defectosConIncidencias.length === 0 || totalDefectosDetectados === 0 ? (
            <div style={{ height: '220px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', textAlign: 'center', padding: '1rem', marginTop: '1rem' }}>
              <AlertCircle size={36} style={{ opacity: 0.3, marginBottom: '0.75rem' }} />
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Sin defectos detectados</span>
              <span style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>No hay detalles de defectos registrados en las inspecciones.</span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.25rem' }}>
              {defectosConIncidencias.map(def => {
                let colorCrit = 'var(--warning)';
                const cLower = def.criticidad.toLowerCase();
                if (cLower.includes('crítica') || cLower.includes('critica') || cLower.includes('critico')) colorCrit = 'var(--danger)';
                else if (cLower.includes('menor')) colorCrit = 'var(--success)';
                else if (cLower.includes('mayor')) colorCrit = 'var(--warning)';

                const porcentaje = (def.cantidad / totalDefectosDetectados) * 100;
                const barWidth = maxDefectosDetectados > 0 ? (def.cantidad / maxDefectosDetectados) * 100 : 0;

                return (
                  <div key={def.idDefecto}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.35rem' }}>
                      <span>{def.nombre}</span>
                      <span style={{ fontWeight: 600, color: colorCrit }}>
                        {def.cantidad.toLocaleString()} · {porcentaje.toFixed(1)}%
                      </span>
                    </div>
                    <div style={{ height: '6px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${barWidth}%`, height: '100%', backgroundColor: colorCrit, borderRadius: '3px', transition: 'width 0.3s' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
}


// --- COMPONENTE: PROTECCIÓN DE RUTAS DE ADMINISTRACIÓN ---
function ProtectedRoute({ children, currentUser }) {
  if (!currentUser || currentUser.rol !== 'Administrador') {
    return <Navigate to="/" replace />;
  }
  return children;
}

// --- COMPONENTE: CRUD GENÉRICO PARA TABLAS DE CONFIGURACIÓN ---
function GenericCRUD({ endpoint, title, idField, fields, displayColumns, serverStatus, onMutation, theme, toggleTheme, currentUser }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formState, setFormState] = useState({});
  const [fileState, setFileState] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/${endpoint}`);
      if (!response.ok) throw new Error('Error al cargar datos');
      const json = await response.json();
      setData(json);
      setError(null);
    } catch (err) {
      setError('No se pudo conectar con el servidor para esta tabla.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const initialForm = {};
    fields.forEach(f => {
      initialForm[f.name] = f.defaultValue !== undefined ? f.defaultValue : '';
    });
    setFormState(initialForm);
    setEditingId(null);
    setIsModalOpen(false);
  }, [endpoint]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    const payload = {};
    fields.forEach(f => {
      if (f.type === 'file') return; // Los archivos se suben aparte tras guardar el registro
      let val = formState[f.name];
      if (editingId && f.name === 'clave' && !val) {
        return; // Excluir contraseña si se deja en blanco al editar
      }
      if (f.type === 'number') {
        val = val === '' ? null : parseFloat(val);
      }
      payload[f.name] = val;
    });

    try {
      let url = `${API_BASE_URL}/api/${endpoint}`;
      let method = 'POST';
      if (editingId) {
        url = `${API_BASE_URL}/api/${endpoint}/${editingId}`;
        method = 'PUT';
      }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.detail || 'Error al procesar la solicitud.');
      }

      const savedRecord = await response.json();
      const recordId = editingId || savedRecord[idField];

      for (const f of fields) {
        if (f.type === 'file' && fileState[f.name]) {
          const fd = new FormData();
          fd.append('file', fileState[f.name]);
          const uploadResp = await fetch(`${API_BASE_URL}/api/${endpoint}/${recordId}/upload/${f.name}`, {
            method: 'POST',
            body: fd
          });
          if (!uploadResp.ok) {
            const errJson = await uploadResp.json();
            throw new Error(errJson.detail || 'El registro se guardó, pero el archivo no se pudo subir.');
          }
        }
      }

      const initialForm = {};
      fields.forEach(f => {
        initialForm[f.name] = f.defaultValue !== undefined ? f.defaultValue : '';
      });
      setFormState(initialForm);
      setFileState({});
      setEditingId(null);
      setIsModalOpen(false);
      loadData();
      if (onMutation) onMutation();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    const initialForm = {};
    fields.forEach(f => {
      initialForm[f.name] = f.defaultValue !== undefined ? f.defaultValue : '';
    });
    setFormState(initialForm);
    setFileState({});
  };

  const handleEdit = (record) => {
    setEditingId(record[idField]);
    const editForm = {};
    fields.forEach(f => {
      if (f.name === 'clave') {
        editForm[f.name] = ''; // Dejar contraseña vacía por defecto
      } else {
        editForm[f.name] = record[f.name] !== null && record[f.name] !== undefined ? record[f.name].toString() : '';
      }
    });
    setFormState(editForm);
    setFileState({});
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Está seguro de eliminar este registro? Esta acción es irreversible.')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/${endpoint}/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.detail || 'No se pudo eliminar el registro.');
      }
      loadData();
      if (onMutation) onMutation();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <>
      {/* Cabecera para reportes impresos */}
      <div className="print-header-container">
        <div className="print-header-brand">Venvidrio - Zona Caliente</div>
        <h1 className="print-header-title">Reporte de Catálogo / Mantenimiento: {title}</h1>
        <div className="print-header-meta">
          <span><strong>Fecha de generación:</strong> {new Date().toLocaleString()}</span>
          <span><strong>Generado por:</strong> {currentUser?.nombre} {currentUser?.apellido} ({currentUser?.rol})</span>
        </div>
        <hr className="print-header-divider" />
      </div>

      <PageHeader title={`Mantenimiento: ${title}`} description={`Pantalla de configuración y CRUD de la tabla '${endpoint}'.`} serverStatus={serverStatus} theme={theme} toggleTheme={toggleTheme} />
      
      <div className="main-content">
        {/* LISTA */}
        <div className="panel-card">
          <div className="panel-header">
            <h2>Listado de {title}</h2>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={() => {
                setEditingId(null);
                const initialForm = {};
                fields.forEach(f => {
                  initialForm[f.name] = f.defaultValue !== undefined ? f.defaultValue : '';
                });
                setFormState(initialForm);
                setFileState({});
                setIsModalOpen(true);
              }}><PlusCircle size={14} /> Registrar {title}</button>
              <button className="btn btn-success" onClick={() => handleExportCSV(title, data, displayColumns)} title="Exportar a CSV / Excel"><Download size={14} /> Excel</button>
              <button className="btn btn-info" onClick={() => window.print()} title="Imprimir / Guardar PDF"><FileText size={14} /> PDF</button>
            </div>
          </div>

          {loading ? (
            <div className="empty-state"><p>Cargando registros...</p></div>
          ) : error ? (
            <div className="alert alert-danger">{error}</div>
          ) : data.length === 0 ? (
            <div className="empty-state"><p>No hay datos registrados en esta tabla.</p></div>
          ) : (
            <div className="table-responsive">
              <table className="table-custom">
                <thead>
                  <tr>
                    {displayColumns.map(col => <th key={col.name}>{col.label}</th>)}
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map(record => (
                    <tr key={record[idField]}>
                      {displayColumns.map(col => {
                        let val = record[col.name];
                        if (col.type === 'badge') {
                          const isAct = val === 'ACTIVO' || val === 'ACTIVA' || val === 'Disponible' || val === 'Aprobado';
                          return (
                            <td key={col.name}>
                              <span className={`badge ${isAct ? 'badge-success' : 'badge-danger'}`}>
                                {val}
                              </span>
                            </td>
                          );
                        }
                        if (col.type === 'file') {
                          return (
                            <td key={col.name}>
                              {val ? (
                                <a href={`${API_BASE_URL}/${col.basePath}/${val}`} target="_blank" rel="noreferrer">Ver PDF</a>
                              ) : '—'}
                            </td>
                          );
                        }
                        return <td key={col.name}>{val}</td>;
                      })}
                      <td>
                        <button className="btn-icon edit" onClick={() => handleEdit(record)} title="Editar"><Pencil size={14} /></button>
                        <button className="btn-icon delete" onClick={() => handleDelete(record[idField])} title="Eliminar"><Trash2 size={14} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* MODAL PARA CREACIÓN Y EDICIÓN (CREATE & UPDATE) */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={handleCloseModal} aria-label="Cerrar modal">
              <X size={16} />
            </button>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              {editingId ? <><Pencil size={18} /> Editar {title}</> : <><PlusCircle size={18} /> Registrar {title}</>}
            </h2>
            <form onSubmit={handleSubmit}>
              {fields.map(f => (
                <div className="form-group" key={f.name}>
                  <label>
                    {f.label} {f.required && !(f.name === 'clave' && editingId) && '*'}
                  </label>
                  {f.type === 'select' ? (
                    <select 
                      className="form-control" 
                      value={formState[f.name] || ''} 
                      onChange={e => setFormState({ ...formState, [f.name]: e.target.value })}
                      required={f.required}
                    >
                      <option value="">-- Seleccionar --</option>
                      {f.options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                  ) : f.type === 'file' ? (
                    <div>
                      <input
                        type="file"
                        className="form-control"
                        accept={f.accept || 'application/pdf'}
                        onChange={e => setFileState({ ...fileState, [f.name]: e.target.files[0] || null })}
                      />
                      {formState[f.name] && (
                        <a href={`${API_BASE_URL}/${f.basePath}/${formState[f.name]}`} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem', marginTop: '0.35rem', display: 'inline-block' }}>
                          Ver archivo actual
                        </a>
                      )}
                    </div>
                  ) : (
                    <input
                      type={f.type || 'text'}
                      className="form-control"
                      value={formState[f.name] || ''}
                      onChange={e => setFormState({ ...formState, [f.name]: e.target.value })}
                      placeholder={f.placeholder || ''}
                      required={f.required && !(f.name === 'clave' && editingId)}
                    />
                  )}
                </div>
              ))}
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.75rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>
                  {saving ? 'Guardando...' : 'Guardar Datos'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

// --- COMPONENTE: MÓDULO UNIFICADO DE MOLDERÍA (Equipos, Vida Útil y Aprobación F-F221001) ---
const COMPONENTES_CPK = ['Molde', 'Premolde', 'Anillo', 'Piston', 'Corona'];
const SECCIONES_CHECKLIST = ['MOLDES', 'FONDOS', 'PREMOLDES', 'BAFFLES', 'EMBUDOS', 'CABEZAS DE SOPLO', 'CORONAS', 'ENFRIADORES DE PISTÓN'];

const nowLocalDateTime = () => new Date().toISOString().slice(0, 16);

const emptyEquipoForm = () => ({
  codigo_molde: '', serial: '', tipo_equipo: 'Molde', proceso: '', acabado: '',
  vida_util_maxima_gruesas: 500000, estado: 'Disponible', plano_pdf: ''
});

function MolderiaPage({ maquinas, usuarios, serverStatus, theme, toggleTheme, currentUser }) {
  const [equipos, setEquipos] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [aprobaciones, setAprobaciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedId, setExpandedId] = useState(null);

  // Modal activo: { type: 'equipo' | 'aprobacion' | 'asignar' | 'cerrar', equipo, historialId? }
  const [modal, setModal] = useState(null);
  const [saving, setSaving] = useState(false);

  const [equipoForm, setEquipoForm] = useState(emptyEquipoForm());
  const [equipoFile, setEquipoFile] = useState(null);
  const [editingEquipoId, setEditingEquipoId] = useState(null);

  const [aprobacionForm, setAprobacionForm] = useState({});
  const [mediciones, setMediciones] = useState([]);
  const [checklist, setChecklist] = useState([]);

  const [asignarForm, setAsignarForm] = useState({ id_maquina: '', fecha_entrada: '' });
  const [cerrarForm, setCerrarForm] = useState({ fecha_salida: '', gruesas_fabricadas_ciclo: 0, condicion_salida: '' });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [eq, hist, apr] = await Promise.all([
        fetch(`${API_BASE_URL}/api/equipos_molderia`).then(r => r.json()),
        fetch(`${API_BASE_URL}/api/historial_vida_util`).then(r => r.json()),
        fetch(`${API_BASE_URL}/api/aprobacion_cambio_trabajo`).then(r => r.json())
      ]);
      setEquipos(eq);
      setHistorial(hist);
      setAprobaciones(apr);
      setError(null);
    } catch (err) {
      setError('No se pudo conectar con el servidor para el módulo de moldería.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const closeModal = () => setModal(null);

  // --- EQUIPO: CREAR / EDITAR ---
  const abrirNuevoEquipo = () => {
    setEquipoForm(emptyEquipoForm());
    setEquipoFile(null);
    setEditingEquipoId(null);
    setModal({ type: 'equipo' });
  };

  const abrirEditarEquipo = (eq) => {
    setEquipoForm({
      codigo_molde: eq.codigo_molde || '', serial: eq.serial || '', tipo_equipo: eq.tipo_equipo || 'Molde',
      proceso: eq.proceso || '', acabado: eq.acabado || '', vida_util_maxima_gruesas: eq.vida_util_maxima_gruesas || 0,
      estado: eq.estado || 'Disponible', plano_pdf: eq.plano_pdf || ''
    });
    setEquipoFile(null);
    setEditingEquipoId(eq.id_equipo);
    setModal({ type: 'equipo' });
  };

  const handleSubmitEquipo = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        codigo_molde: equipoForm.codigo_molde,
        serial: equipoForm.serial,
        tipo_equipo: equipoForm.tipo_equipo,
        proceso: equipoForm.proceso || null,
        acabado: equipoForm.acabado || null,
        vida_util_maxima_gruesas: parseFloat(equipoForm.vida_util_maxima_gruesas) || 0,
        estado: equipoForm.estado
      };
      const url = editingEquipoId ? `${API_BASE_URL}/api/equipos_molderia/${editingEquipoId}` : `${API_BASE_URL}/api/equipos_molderia`;
      const method = editingEquipoId ? 'PUT' : 'POST';
      const response = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.detail || 'Error al guardar el equipo.');
      }
      const saved = await response.json();
      const id = editingEquipoId || saved.id_equipo;

      if (equipoFile) {
        const fd = new FormData();
        fd.append('file', equipoFile);
        const up = await fetch(`${API_BASE_URL}/api/equipos_molderia/${id}/upload/plano_pdf`, { method: 'POST', body: fd });
        if (!up.ok) {
          const errJson = await up.json();
          throw new Error(errJson.detail || 'El equipo se guardó, pero el plano no se pudo subir.');
        }
      }
      closeModal();
      loadAll();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEquipo = async (id) => {
    if (!confirm('¿Está seguro de eliminar este equipo de moldería? Se eliminará también su historial y aprobaciones asociadas.')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/equipos_molderia/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.detail || 'No se pudo eliminar el equipo.');
      }
      loadAll();
    } catch (err) {
      alert(err.message);
    }
  };

  // --- APROBACIÓN (F-F221001) ---
  const abrirAprobacion = (eq) => {
    setAprobacionForm({
      fecha_inspeccion: nowLocalDateTime(),
      resultado_general: 'Aprobado',
      observaciones: '',
      elaborado_por: currentUser?.id_usuario?.toString() || '',
      revisado_por: '',
      aprobado_por: ''
    });
    setMediciones([]);
    setChecklist([]);
    setModal({ type: 'aprobacion', equipo: eq });
  };

  const addMedicion = () => setMediciones([...mediciones, { componente: 'Molde', variable_nombre: '', valor_cpk: '' }]);
  const removeMedicion = (idx) => setMediciones(mediciones.filter((_, i) => i !== idx));
  const updateMedicion = (idx, field, value) => {
    const next = [...mediciones];
    next[idx] = { ...next[idx], [field]: value };
    setMediciones(next);
  };

  const addChecklistItem = () => setChecklist([...checklist, { equipo_seccion: 'MOLDES', variable_inspeccionada: '', estado: 'NA' }]);
  const removeChecklistItem = (idx) => setChecklist(checklist.filter((_, i) => i !== idx));
  const updateChecklistItem = (idx, field, value) => {
    const next = [...checklist];
    next[idx] = { ...next[idx], [field]: value };
    setChecklist(next);
  };

  const handleSubmitAprobacion = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        equipo_id: modal.equipo.id_equipo,
        fecha_inspeccion: aprobacionForm.fecha_inspeccion,
        resultado_general: aprobacionForm.resultado_general,
        observaciones: aprobacionForm.observaciones || null,
        elaborado_por: aprobacionForm.elaborado_por ? parseInt(aprobacionForm.elaborado_por, 10) : null,
        revisado_por: aprobacionForm.revisado_por ? parseInt(aprobacionForm.revisado_por, 10) : null,
        aprobado_por: aprobacionForm.aprobado_por ? parseInt(aprobacionForm.aprobado_por, 10) : null,
        mediciones,
        checklist
      };
      const response = await fetch(`${API_BASE_URL}/api/aprobacion_cambio_trabajo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.detail || 'Error al registrar la aprobación.');
      }
      closeModal();
      loadAll();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  // --- ASIGNAR A MÁQUINA (abre historial_vida_util) ---
  const abrirAsignar = (eq) => {
    setAsignarForm({ id_maquina: '', fecha_entrada: nowLocalDateTime() });
    setModal({ type: 'asignar', equipo: eq });
  };

  const handleSubmitAsignar = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        equipo_id: modal.equipo.id_equipo,
        id_maquina: asignarForm.id_maquina ? parseInt(asignarForm.id_maquina, 10) : null,
        fecha_entrada: asignarForm.fecha_entrada,
        gruesas_fabricadas_ciclo: 0,
        registrado_por_usuario_id: currentUser?.id_usuario || null
      };
      const response = await fetch(`${API_BASE_URL}/api/historial_vida_util`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.detail || 'No se pudo asignar el equipo a la máquina.');
      }
      closeModal();
      loadAll();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  // --- CERRAR CICLO DE USO ---
  const abrirCerrarCiclo = (eq) => {
    const abierto = historial.find(h => h.equipo_id === eq.id_equipo && !h.fecha_salida);
    if (!abierto) {
      alert('No se encontró un registro de uso abierto para este equipo.');
      return;
    }
    setCerrarForm({ fecha_salida: nowLocalDateTime(), gruesas_fabricadas_ciclo: 0, condicion_salida: '' });
    setModal({ type: 'cerrar', equipo: eq, historialId: abierto.id_historial });
  };

  const handleSubmitCerrar = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        fecha_salida: cerrarForm.fecha_salida,
        gruesas_fabricadas_ciclo: parseFloat(cerrarForm.gruesas_fabricadas_ciclo) || 0,
        condicion_salida: cerrarForm.condicion_salida || null
      };
      const response = await fetch(`${API_BASE_URL}/api/historial_vida_util/${modal.historialId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.detail || 'No se pudo cerrar el ciclo de uso.');
      }
      closeModal();
      loadAll();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const equiposCols = [
    { name: 'codigo_molde', label: 'Código' },
    { name: 'serial', label: 'Serial' },
    { name: 'tipo_equipo', label: 'Tipo' },
    { name: 'vida_util_remanente', label: 'Remanente (G)' },
    { name: 'estado', label: 'Estado' }
  ];

  return (
    <>
      <div className="print-header-container">
        <div className="print-header-brand">Venvidrio - Zona Caliente</div>
        <h1 className="print-header-title">Módulo de Moldería: Equipos, Vida Útil y Aprobación de Cambio de Trabajo</h1>
        <div className="print-header-meta">
          <span><strong>Fecha de generación:</strong> {new Date().toLocaleString()}</span>
          <span><strong>Generado por:</strong> {currentUser?.nombre} {currentUser?.apellido} ({currentUser?.rol})</span>
        </div>
        <hr className="print-header-divider" />
      </div>

      <PageHeader title="Moldería" description="Equipos, aprobación de montaje (F-F221001) y control de vida útil, todo en un solo lugar." serverStatus={serverStatus} theme={theme} toggleTheme={toggleTheme} />

      <div className="main-content">
        <div className="panel-card">
          <div className="panel-header">
            <h2>Equipos de Moldería</h2>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={abrirNuevoEquipo}><PlusCircle size={14} /> Nuevo Equipo</button>
              <button className="btn btn-secondary" onClick={loadAll}><RefreshCw size={14} /> Recargar</button>
              <button className="btn btn-success" onClick={() => handleExportCSV('Equipos_Molderia', equipos, equiposCols)} title="Exportar a CSV / Excel"><Download size={14} /> Excel</button>
              <button className="btn btn-info" onClick={() => window.print()} title="Imprimir / Guardar PDF"><FileText size={14} /> PDF</button>
            </div>
          </div>

          {loading ? (
            <div className="empty-state"><p>Cargando registros...</p></div>
          ) : error ? (
            <div className="alert alert-danger">{error}</div>
          ) : equipos.length === 0 ? (
            <div className="empty-state"><p>No hay equipos de moldería registrados. Comienza creando uno con "Nuevo Equipo".</p></div>
          ) : (
            <div className="table-responsive">
              <table className="table-custom">
                <thead>
                  <tr>
                    <th></th>
                    <th>Código</th>
                    <th>Serial</th>
                    <th>Tipo</th>
                    <th>Vida Útil</th>
                    <th>Estado</th>
                    <th>Plano</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {equipos.map(eq => {
                    const maxima = parseFloat(eq.vida_util_maxima_gruesas) || 0;
                    const remanente = eq.vida_util_remanente != null ? parseFloat(eq.vida_util_remanente) : maxima;
                    const pct = maxima > 0 ? Math.max(0, Math.min(100, (remanente / maxima) * 100)) : 0;
                    const barColor = pct > 30 ? '#22c55e' : pct >= 10 ? '#eab308' : '#ef4444';
                    const isExpanded = expandedId === eq.id_equipo;
                    const susAprobaciones = aprobaciones.filter(a => a.equipo_id === eq.id_equipo);
                    const suHistorial = historial.filter(h => h.equipo_id === eq.id_equipo);
                    return (
                      <React.Fragment key={eq.id_equipo}>
                        <tr>
                          <td>
                            <button className="btn-icon" onClick={() => setExpandedId(isExpanded ? null : eq.id_equipo)} title="Ver detalle">
                              {isExpanded ? <X size={14} /> : <Search size={14} />}
                            </button>
                          </td>
                          <td>{eq.codigo_molde}</td>
                          <td>{eq.serial}</td>
                          <td>{eq.tipo_equipo}</td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', minWidth: '110px' }}>
                              <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 4, overflow: 'hidden', height: 8, width: '100%' }}>
                                <div style={{ width: `${pct}%`, background: barColor, height: '100%' }} />
                              </div>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{Math.round(pct)}% ({remanente.toLocaleString()} G)</span>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${eq.estado === 'Disponible' ? 'badge-success' : eq.estado === 'En Uso' ? 'badge-warning' : 'badge-danger'}`}>
                              {eq.estado}
                            </span>
                          </td>
                          <td>
                            {eq.plano_pdf ? (
                              <a href={`${API_BASE_URL}/uploads/moldes/${eq.plano_pdf}`} target="_blank" rel="noreferrer">Ver PDF</a>
                            ) : '—'}
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                              {eq.estado === 'Disponible' && (
                                <>
                                  <button className="btn btn-primary" style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem' }} onClick={() => abrirAsignar(eq)}>Asignar</button>
                                  <button className="btn btn-secondary" style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem' }} onClick={() => abrirAprobacion(eq)}>Aprobar</button>
                                </>
                              )}
                              {eq.estado === 'En Uso' && (
                                <button className="btn btn-success" style={{ padding: '0.35rem 0.6rem', fontSize: '0.8rem' }} onClick={() => abrirCerrarCiclo(eq)}>Cerrar Ciclo</button>
                              )}
                              <button className="btn-icon edit" onClick={() => abrirEditarEquipo(eq)} title="Editar"><Pencil size={14} /></button>
                              <button className="btn-icon delete" onClick={() => handleDeleteEquipo(eq.id_equipo)} title="Eliminar"><Trash2 size={14} /></button>
                            </div>
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr>
                            <td colSpan={8} style={{ background: 'rgba(255,255,255,0.03)' }}>
                              <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', padding: '0.75rem 0.5rem' }}>
                                <div style={{ flex: 1, minWidth: '280px' }}>
                                  <strong style={{ fontSize: '0.85rem' }}>Aprobaciones (F-F221001)</strong>
                                  {susAprobaciones.length === 0 ? (
                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>Sin aprobaciones registradas.</p>
                                  ) : (
                                    <ul style={{ fontSize: '0.8rem', marginTop: '0.35rem', paddingLeft: '1.1rem' }}>
                                      {susAprobaciones.map(a => (
                                        <li key={a.id_aprobacion}>
                                          {a.fecha_inspeccion?.replace('T', ' ').slice(0, 16)} — {a.resultado_general} ({a.elaborado_por_nombre || 's/n'})
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                                <div style={{ flex: 1, minWidth: '280px' }}>
                                  <strong style={{ fontSize: '0.85rem' }}>Historial de Uso</strong>
                                  {suHistorial.length === 0 ? (
                                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>Sin historial de uso.</p>
                                  ) : (
                                    <ul style={{ fontSize: '0.8rem', marginTop: '0.35rem', paddingLeft: '1.1rem' }}>
                                      {suHistorial.map(h => (
                                        <li key={h.id_historial}>
                                          {h.fecha_entrada?.replace('T', ' ').slice(0, 16)} → {h.fecha_salida ? h.fecha_salida.replace('T', ' ').slice(0, 16) : 'en curso'}
                                          {h.maquina_codigo ? ` (${h.maquina_codigo})` : ''} — {h.gruesas_fabricadas_ciclo || 0} G
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* MODAL: EQUIPO (CREAR/EDITAR) */}
      {modal?.type === 'equipo' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={closeModal} aria-label="Cerrar modal"><X size={16} /></button>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
              {editingEquipoId ? <><Pencil size={18} /> Editar Equipo</> : <><PlusCircle size={18} /> Nuevo Equipo de Moldería</>}
            </h2>
            <form onSubmit={handleSubmitEquipo}>
              <div className="form-group">
                <label>Código de Molde *</label>
                <input type="text" className="form-control" placeholder="Ej: MOL-CERV-330-A1" value={equipoForm.codigo_molde} onChange={e => setEquipoForm({ ...equipoForm, codigo_molde: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Serial *</label>
                <input type="text" className="form-control" placeholder="Ej: SN-2026-001" value={equipoForm.serial} onChange={e => setEquipoForm({ ...equipoForm, serial: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Tipo de Equipo *</label>
                <select className="form-control" value={equipoForm.tipo_equipo} onChange={e => setEquipoForm({ ...equipoForm, tipo_equipo: e.target.value })} required>
                  {['Molde', 'Premolde', 'Anillo', 'Piston', 'Corona', 'Baffle', 'Fondo', 'Embudo', 'Cabeza Soplo'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Proceso</label>
                <input type="text" className="form-control" placeholder="Ej: Blow & Blow, Press & Blow, NNPB" value={equipoForm.proceso} onChange={e => setEquipoForm({ ...equipoForm, proceso: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Acabado</label>
                <input type="text" className="form-control" value={equipoForm.acabado} onChange={e => setEquipoForm({ ...equipoForm, acabado: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Vida Útil Máxima (Gruesas) *</label>
                <input type="number" className="form-control" placeholder="Ej: 500000" value={equipoForm.vida_util_maxima_gruesas} onChange={e => setEquipoForm({ ...equipoForm, vida_util_maxima_gruesas: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Estado *</label>
                <select className="form-control" value={equipoForm.estado} onChange={e => setEquipoForm({ ...equipoForm, estado: e.target.value })} required>
                  <option value="Disponible">Disponible</option>
                  <option value="En Uso">En Uso</option>
                  <option value="Mantenimiento">Mantenimiento</option>
                  <option value="Scrap">Scrap / Desincorporado</option>
                </select>
              </div>
              <div className="form-group">
                <label>Plano del Molde (PDF)</label>
                <input type="file" className="form-control" accept="application/pdf" onChange={e => setEquipoFile(e.target.files[0] || null)} />
                {equipoForm.plano_pdf && (
                  <a href={`${API_BASE_URL}/uploads/moldes/${equipoForm.plano_pdf}`} target="_blank" rel="noreferrer" style={{ fontSize: '0.8rem', marginTop: '0.35rem', display: 'inline-block' }}>
                    Ver plano actual
                  </a>
                )}
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.75rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>{saving ? 'Guardando...' : 'Guardar Datos'}</button>
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ASIGNAR A MÁQUINA */}
      {modal?.type === 'asignar' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={closeModal} aria-label="Cerrar modal"><X size={16} /></button>
            <h2 style={{ marginBottom: '0.35rem' }}>Asignar a Máquina</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              {modal.equipo.codigo_molde} ({modal.equipo.serial})
            </p>
            <form onSubmit={handleSubmitAsignar}>
              <div className="form-group">
                <label>Máquina</label>
                <select className="form-control" value={asignarForm.id_maquina} onChange={e => setAsignarForm({ ...asignarForm, id_maquina: e.target.value })}>
                  <option value="">-- Seleccionar --</option>
                  {maquinas.filter(m => m.estado === 'ACTIVA').map(m => <option key={m.id_maquina} value={m.id_maquina}>{m.codigo}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Fecha de Entrada *</label>
                <input type="datetime-local" className="form-control" value={asignarForm.fecha_entrada} onChange={e => setAsignarForm({ ...asignarForm, fecha_entrada: e.target.value })} required />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.75rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>{saving ? 'Guardando...' : 'Confirmar Asignación'}</button>
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CERRAR CICLO DE USO */}
      {modal?.type === 'cerrar' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={closeModal} aria-label="Cerrar modal"><X size={16} /></button>
            <h2 style={{ marginBottom: '0.35rem' }}>Cerrar Ciclo de Uso</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              {modal.equipo.codigo_molde} ({modal.equipo.serial})
            </p>
            <form onSubmit={handleSubmitCerrar}>
              <div className="form-group">
                <label>Fecha de Salida *</label>
                <input type="datetime-local" className="form-control" value={cerrarForm.fecha_salida} onChange={e => setCerrarForm({ ...cerrarForm, fecha_salida: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Gruesas Fabricadas en el Ciclo *</label>
                <input type="number" className="form-control" value={cerrarForm.gruesas_fabricadas_ciclo} onChange={e => setCerrarForm({ ...cerrarForm, gruesas_fabricadas_ciclo: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Condición del Equipo a la Salida</label>
                <input type="text" className="form-control" value={cerrarForm.condicion_salida} onChange={e => setCerrarForm({ ...cerrarForm, condicion_salida: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.75rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>{saving ? 'Guardando...' : 'Cerrar Ciclo'}</button>
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: NUEVA APROBACIÓN (F-F221001) */}
      {modal?.type === 'aprobacion' && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={closeModal} aria-label="Cerrar modal"><X size={16} /></button>
            <h2 style={{ marginBottom: '0.35rem' }}>Nueva Aprobación de Cambio de Trabajo</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
              {modal.equipo.codigo_molde} ({modal.equipo.serial})
            </p>
            <form onSubmit={handleSubmitAprobacion}>
              <div className="form-group">
                <label>Fecha de Inspección *</label>
                <input type="datetime-local" className="form-control" value={aprobacionForm.fecha_inspeccion} onChange={e => setAprobacionForm({ ...aprobacionForm, fecha_inspeccion: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Resultado General *</label>
                <select className="form-control" value={aprobacionForm.resultado_general} onChange={e => setAprobacionForm({ ...aprobacionForm, resultado_general: e.target.value })} required>
                  <option value="Aprobado">Aprobado</option>
                  <option value="Aprobado con Observaciones">Aprobado con Observaciones</option>
                  <option value="Rechazado">Rechazado</option>
                </select>
              </div>
              <div className="form-group">
                <label>Elaborado Por</label>
                <select className="form-control" value={aprobacionForm.elaborado_por} onChange={e => setAprobacionForm({ ...aprobacionForm, elaborado_por: e.target.value })}>
                  <option value="">-- Seleccionar --</option>
                  {usuarios.map(u => <option key={u.id_usuario} value={u.id_usuario}>{u.nombre} {u.apellido}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Revisado Por</label>
                <select className="form-control" value={aprobacionForm.revisado_por} onChange={e => setAprobacionForm({ ...aprobacionForm, revisado_por: e.target.value })}>
                  <option value="">-- Seleccionar --</option>
                  {usuarios.map(u => <option key={u.id_usuario} value={u.id_usuario}>{u.nombre} {u.apellido}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Aprobado Por</label>
                <select className="form-control" value={aprobacionForm.aprobado_por} onChange={e => setAprobacionForm({ ...aprobacionForm, aprobado_por: e.target.value })}>
                  <option value="">-- Seleccionar --</option>
                  {usuarios.map(u => <option key={u.id_usuario} value={u.id_usuario}>{u.nombre} {u.apellido}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Observaciones</label>
                <textarea className="form-control" rows="2" value={aprobacionForm.observaciones} onChange={e => setAprobacionForm({ ...aprobacionForm, observaciones: e.target.value })}></textarea>
              </div>

              <div style={{ marginTop: '1.5rem', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.05rem' }}>Evaluación Dimensional (CPK)</h3>
                <button type="button" className="btn btn-secondary" onClick={addMedicion}><PlusCircle size={14} /> Agregar Medición</button>
              </div>
              {mediciones.map((m, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                  <select className="form-control" value={m.componente} onChange={e => updateMedicion(idx, 'componente', e.target.value)}>
                    {COMPONENTES_CPK.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <input type="text" className="form-control" placeholder="Variable (Ej: Diámetro T)" value={m.variable_nombre} onChange={e => updateMedicion(idx, 'variable_nombre', e.target.value)} />
                  <input type="text" className="form-control" placeholder="Valor CPK o NA" value={m.valor_cpk} onChange={e => updateMedicion(idx, 'valor_cpk', e.target.value)} />
                  <button type="button" className="btn-icon delete" onClick={() => removeMedicion(idx)} title="Eliminar"><Trash2 size={14} /></button>
                </div>
              ))}

              <div style={{ marginTop: '1.5rem', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: '1.05rem' }}>Checklist de Conformidad</h3>
                <button type="button" className="btn btn-secondary" onClick={addChecklistItem}><PlusCircle size={14} /> Agregar Ítem</button>
              </div>
              {checklist.map((c, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem', alignItems: 'center' }}>
                  <select className="form-control" value={c.equipo_seccion} onChange={e => updateChecklistItem(idx, 'equipo_seccion', e.target.value)}>
                    {SECCIONES_CHECKLIST.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <input type="text" className="form-control" placeholder="Variable inspeccionada" value={c.variable_inspeccionada} onChange={e => updateChecklistItem(idx, 'variable_inspeccionada', e.target.value)} />
                  <select className="form-control" value={c.estado} onChange={e => updateChecklistItem(idx, 'estado', e.target.value)}>
                    <option value="Conforme">Conforme</option>
                    <option value="No Conforme">No Conforme</option>
                    <option value="NA">N/A</option>
                  </select>
                  <button type="button" className="btn-icon delete" onClick={() => removeChecklistItem(idx)} title="Eliminar"><Trash2 size={14} /></button>
                </div>
              ))}

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.75rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>{saving ? 'Guardando...' : 'Registrar Aprobación'}</button>
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

// --- COMPONENTE PRINCIPAL ---
export default function App() {
  // --- TEMA CLARO / OSCURO ---
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('venvidrio_theme');
    return saved ? saved : 'dark';
  });

  useEffect(() => {
    document.body.className = theme === 'light' ? 'light-theme' : '';
    localStorage.setItem('venvidrio_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // --- AUTENTICACIÓN ---
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('venvidrio_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loginForm, setLoginForm] = useState({ usuario: '', clave: '' });
  const [loginError, setLoginError] = useState(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // --- CONFIGURACIÓN Y ESTADO DE CONEXIÓN ---
  const [serverStatus, setServerStatus] = useState({ online: false, db_connected: false });
  const [serverTimeOffset, setServerTimeOffset] = useState(0);
  const [notification, setNotification] = useState(null);

  const getServerNow = () => new Date(Date.now() + (serverTimeOffset || 0));

  // --- LISTAS MAESTRAS (DROPDOWNS) ---
  const [usuarios, setUsuarios] = useState([]);
  const [turnos, setTurnos] = useState([]);
  const [grupos, setGrupos] = useState([]);
  const [maquinas, setMaquinas] = useState([]);
  const [secciones, setSecciones] = useState([]);
  const [productos, setProductos] = useState([]);
  const [inspectores, setInspectores] = useState([]);
  const [tiposParadas, setTiposParadas] = useState([]);
  const [cambiosMoldes, setCambiosMoldes] = useState([]);
  const [cambiosPremoldes, setCambiosPremoldes] = useState([]);
  const [moldesGlobal, setMoldesGlobal] = useState([]);
  const [premoldesGlobal, setPremoldesGlobal] = useState([]);

  // --- COLUMNAS DE REPORTES PARA MÓDULOS OPERATIVOS ---
  const produccionCols = [
    { name: 'fecha', label: 'Fecha' },
    { name: 'maquina_codigo', label: 'Máquina' },
    { name: 'turno_codigo', label: 'Turno' },
    { name: 'grupo_codigo', label: 'Grupo' },
    { name: 'producto_nombre', label: 'Producto' },
    { name: 'paletas_producidas', label: 'Paletas' },
    { name: 'gruesas_producidas', label: 'Gruesas Producidas' },
    { name: 'gruesas_empacadas', label: 'Gruesas Empacadas' },
    { name: 'gruesas_retenidas', label: 'Gruesas Retenidas' },
    { name: 'observaciones', label: 'Observaciones' }
  ];

  const inspeccionesCols = [
    { name: 'fecha', label: 'Fecha' },
    { name: 'hora', label: 'Hora' },
    { name: 'maquina_codigo', label: 'Máquina' },
    { name: 'seccion_numero', label: 'Sección' },
    { name: 'inspector_nombre', label: 'Inspector' },
    { name: 'producto_nombre', label: 'Producto' },
    { name: 'lote', label: 'Lote' },
    { name: 'temperatura_maquina', label: 'Temp (°C)' },
    { name: 'observaciones', label: 'Observaciones' }
  ];

  const paradasCols = [
    { name: 'fecha', label: 'Fecha' },
    { name: 'maquina_codigo', label: 'Máquina' },
    { name: 'seccion_numero', label: 'Sección' },
    { name: 'tipo_parada_nombre', label: 'Tipo Parada' },
    { name: 'minutos_parada', label: 'Minutos' },
    { name: 'descripcion', label: 'Detalle' },
    { name: 'hora_inicio', label: 'Hora Inicio' },
    { name: 'hora_fin', label: 'Hora Fin' }
  ];

  // --- LISTAS TRANSACCIONALES ---
  const [produccion, setProduccion] = useState([]);
  const [inspecciones, setInspecciones] = useState([]);
  const [detalleInspeccion, setDetalleInspeccion] = useState([]);
  const [paradas, setParadas] = useState([]);

  // --- FILTROS DE FECHA PARA REPORTES ---
  const [prodFilterDesde, setProdFilterDesde] = useState('');
  const [prodFilterHasta, setProdFilterHasta] = useState('');
  const [prodFilterGrupo, setProdFilterGrupo] = useState('');
  const [prodFilterTurno, setProdFilterTurno] = useState('');

  const [inspFilterDesde, setInspFilterDesde] = useState('');
  const [inspFilterHasta, setInspFilterHasta] = useState('');

  const [paraFilterDesde, setParaFilterDesde] = useState('');
  const [paraFilterHasta, setParaFilterHasta] = useState('');

  // --- FORMULARIOS TRANSACCIONALES ---
  const [produccionForm, setProduccionForm] = useState({
    fecha: new Date().toISOString().split('T')[0],
    id_turno: '', id_maquina: '', id_producto: '', id_usuario: '', id_grupo: '',
    paletas_producidas: 0, gruesas_producidas: 0, gruesas_empacadas: 0, gruesas_retenidas: 0,
    observaciones: ''
  });
  const [editingProduccionId, setEditingProduccionId] = useState(null);
  const [isProduccionFormOpen, setIsProduccionFormOpen] = useState(false);
  const [produccionDetalleModal, setProduccionDetalleModal] = useState(null);
  const [turnoConfirmModal, setTurnoConfirmModal] = useState({
    isOpen: false,
    nuevoTurno: null,
    turnoAnterior: null,
    turnoActualServidor: null,
    fecha: ''
  });

  const [inspeccionForm, setInspeccionForm] = useState({
    fecha: new Date().toISOString().split('T')[0],
    hora: new Date().toTimeString().split(' ')[0],
    id_turno: '', id_inspector: '', id_maquina: '', id_seccion: '', id_producto: '',
    lote: '', temperatura_maquina: 1100, observaciones: ''
  });
  const [editingInspeccionId, setEditingInspeccionId] = useState(null);
  const [isInspeccionFormOpen, setIsInspeccionFormOpen] = useState(false);

  const [paradaForm, setParadaForm] = useState({
    fecha: new Date().toISOString().split('T')[0],
    id_turno: '', id_maquina: '', id_seccion: '', id_tipo_parada: '',
    hora_inicio: '', hora_fin: '', minutos_parada: 0, descripcion: ''
  });
  const [editingParadaId, setEditingParadaId] = useState(null);
  const [isParadaFormOpen, setIsParadaFormOpen] = useState(false);

  // --- CARGA DE DATOS INICIALES ---
  useEffect(() => {
    checkSystemStatus();
    loadInitData();
    const statusInterval = setInterval(checkSystemStatus, 60000);
    return () => clearInterval(statusInterval);
  }, []);

  // Preseleccionar usuario en producción
  useEffect(() => {
    if (currentUser && !produccionForm.id_usuario) {
      setProduccionForm(prev => ({ ...prev, id_usuario: currentUser.id_usuario.toString() }));
    }
  }, [currentUser]);

  // Asignar automáticamente el turno vigente según la hora del servidor al registrar producción
  useEffect(() => {
    if (turnos.length > 0 && !editingProduccionId && !produccionForm.id_turno) {
      const idTurno = determinarTurnoActual(turnos, getServerNow());
      if (idTurno) setProduccionForm(prev => ({ ...prev, id_turno: idTurno.toString() }));
    }
  }, [turnos, editingProduccionId, serverTimeOffset]);

  // Carga perezosa (lazy) de listas operativas al autenticarse
  useEffect(() => {
    if (currentUser) {
      fetchData('produccion', setProduccion);
      fetchData('inspecciones', setInspecciones);
      fetchData('detalle_inspeccion', setDetalleInspeccion);
      fetchData('paradas', setParadas);
    }
  }, [currentUser]);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const checkSystemStatus = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/status`);
      if (response.ok) {
        const data = await response.json();
        if (data.timestamp) {
          const sTime = new Date(data.timestamp).getTime();
          if (!isNaN(sTime)) {
            setServerTimeOffset(sTime - Date.now());
          }
        }
        setServerStatus({ online: true, db_connected: data.db_connected, timestamp: data.timestamp });
      } else {
        setServerStatus({ online: false, db_connected: false });
      }
    } catch {
      setServerStatus({ online: false, db_connected: false });
    }
  };

  const loadInitData = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/init-data`);
      if (response.ok) {
        const data = await response.json();
        setUsuarios(data.usuarios || []);
        setTurnos(data.turnos || []);
        setGrupos(data.grupos || []);
        setMaquinas(data.maquinas || []);
        setSecciones(data.secciones || []);
        setProductos(data.productos || []);
        setInspectores(data.inspectores || []);
        setTiposParadas(data.tipos_paradas || []);
        setCambiosMoldes(data.cambios_moldes || []);
        setCambiosPremoldes(data.cambios_premoldes || []);
        setMoldesGlobal(data.moldes || []);
        setPremoldesGlobal(data.premoldes || []);
      }
    } catch (err) {
      console.error('Error cargando iniciales:', err);
    }
  };

  const fetchData = async (endpoint, setter) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/${endpoint}`);
      if (response.ok) {
        const json = await response.json();
        setter(json);
      }
    } catch (err) {
      console.error(`Error cargando ${endpoint}:`, err);
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      if (response.ok) {
        const user = await response.json();
        setCurrentUser(user);
        localStorage.setItem('venvidrio_user', JSON.stringify(user));
        showNotification(`¡Sesión iniciada como ${user.nombre}!`);
      } else {
        const err = await response.json();
        setLoginError(err.detail || 'Usuario o contraseña incorrectos.');
      }
    } catch {
      setLoginError('No se pudo conectar con el servidor backend.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('venvidrio_user');
    setLoginForm({ usuario: '', clave: '' });
    showNotification('Sesión finalizada.');
  };

  // --- TRANSACCIONAL: PRODUCCIÓN ---
  const resetProduccionForm = () => {
    setEditingProduccionId(null);
    setIsProduccionFormOpen(false);
    const serverNow = getServerNow();
    const idTurnoVigente = determinarTurnoActual(turnos, serverNow);
    setProduccionForm({
      fecha: formatDateLocal(serverNow),
      id_turno: (idTurnoVigente || '').toString(),
      id_maquina: '',
      id_producto: '',
      id_usuario: currentUser ? currentUser.id_usuario.toString() : '',
      id_grupo: '',
      paletas_producidas: 0,
      gruesas_producidas: 0,
      gruesas_empacadas: 0,
      gruesas_retenidas: 0,
      observaciones: ''
    });
  };

  const handleTurnoChange = (e) => {
    const nuevoId = e.target.value;
    if (!nuevoId) {
      setProduccionForm(prev => ({ ...prev, id_turno: '' }));
      return;
    }
    const turnoDestino = turnos.find(t => String(t.id_turno) === String(nuevoId));
    if (!turnoDestino) return;

    const serverNow = getServerNow();
    const estado = getEstadoTurno(turnoDestino, produccionForm.fecha, serverNow, turnos);

    if (estado.status === 'FUTURE') {
      showNotification('No está permitido registrar producción para un turno futuro.', 'error');
      return;
    }

    if (estado.status === 'PAST') {
      const idTurnoActual = determinarTurnoActual(turnos, serverNow);
      const turnoActualObj = turnos.find(t => String(t.id_turno) === String(idTurnoActual));
      const turnoPrevioObj = turnos.find(t => String(t.id_turno) === String(produccionForm.id_turno)) || turnoActualObj;
      setTurnoConfirmModal({
        isOpen: true,
        nuevoTurno: turnoDestino,
        turnoAnterior: turnoPrevioObj,
        turnoActualServidor: turnoActualObj,
        fecha: produccionForm.fecha
      });
      return;
    }

    // Si es el turno actual vigente según el horario del servidor
    setProduccionForm(prev => ({ ...prev, id_turno: nuevoId }));
    showNotification(`Turno asignado al vigente del servidor (${turnoDestino.codigo_turno}).`, 'info');
  };

  const handleConfirmarCambioTurno = () => {
    if (turnoConfirmModal.nuevoTurno) {
      setProduccionForm(prev => ({
        ...prev,
        id_turno: turnoConfirmModal.nuevoTurno.id_turno.toString()
      }));
      showNotification(`Se seleccionó el turno pasado: ${turnoConfirmModal.nuevoTurno.codigo_turno}.`, 'warning');
    }
    setTurnoConfirmModal({ isOpen: false, nuevoTurno: null, turnoAnterior: null, turnoActualServidor: null, fecha: '' });
  };

  const handleCancelarCambioTurno = () => {
    setTurnoConfirmModal({ isOpen: false, nuevoTurno: null, turnoAnterior: null, turnoActualServidor: null, fecha: '' });
  };

  const handleFechaProduccionChange = (e) => {
    const nuevaFecha = e.target.value;
    const serverNow = getServerNow();
    const hoyStr = formatDateLocal(serverNow);

    if (nuevaFecha > hoyStr) {
      showNotification('No está permitido seleccionar una fecha futura.', 'error');
      return;
    }

    // Al cambiar la fecha, verificar si el turno actual sigue siendo válido (no futuro)
    const turnoSel = turnos.find(t => String(t.id_turno) === String(produccionForm.id_turno));
    if (turnoSel) {
      const estado = getEstadoTurno(turnoSel, nuevaFecha, serverNow, turnos);
      if (estado.status === 'FUTURE') {
        const idTurnoActual = determinarTurnoActual(turnos, serverNow);
        setProduccionForm(prev => ({
          ...prev,
          fecha: nuevaFecha,
          id_turno: (idTurnoActual || '').toString()
        }));
        showNotification('El turno previo no es válido para esta fecha; se asignó el turno vigente.', 'warning');
        return;
      }
    }

    setProduccionForm(prev => ({ ...prev, fecha: nuevaFecha }));
  };

  const handleProduccionSubmit = async (e) => {
    e.preventDefault();
    const serverNow = getServerNow();
    const hoyStr = formatDateLocal(serverNow);
    if (produccionForm.fecha > hoyStr) {
      alert('Error: No se permite registrar producción para una fecha futura.');
      return;
    }
    const turnoSel = turnos.find(t => String(t.id_turno) === String(produccionForm.id_turno));
    if (turnoSel) {
      const estado = getEstadoTurno(turnoSel, produccionForm.fecha, serverNow, turnos);
      if (estado.status === 'FUTURE') {
        alert('Error: No está permitido registrar producción para un turno futuro.');
        return;
      }
    }
    try {
      const url = editingProduccionId 
        ? `${API_BASE_URL}/api/produccion/${editingProduccionId}`
        : `${API_BASE_URL}/api/produccion`;
      
      const response = await fetch(url, {
        method: editingProduccionId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fecha: produccionForm.fecha,
          id_turno: parseInt(produccionForm.id_turno, 10),
          id_maquina: parseInt(produccionForm.id_maquina, 10),
          id_producto: parseInt(produccionForm.id_producto, 10),
          id_usuario: parseInt(produccionForm.id_usuario, 10),
          id_grupo: produccionForm.id_grupo ? parseInt(produccionForm.id_grupo, 10) : null,
          paletas_producidas: parseFloat(produccionForm.paletas_producidas) || 0,
          gruesas_producidas: parseFloat(produccionForm.gruesas_producidas) || 0,
          gruesas_empacadas: parseFloat(produccionForm.gruesas_empacadas) || 0,
          gruesas_retenidas: parseFloat(produccionForm.gruesas_retenidas) || 0,
          observaciones: produccionForm.observaciones
        })
      });

      if (response.ok) {
        showNotification(editingProduccionId ? 'Producción actualizada.' : 'Producción registrada.');
        resetProduccionForm();
        fetchData('produccion', setProduccion);
      } else {
        const err = await response.json();
        alert(`Error: ${err.detail || 'No se pudo registrar la producción'}`);
      }
    } catch {
      alert('Error en conexión con el backend.');
    }
  };

  const handleDeleteProduccion = async (id) => {
    if (!confirm('¿Seguro que desea eliminar el registro de producción?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/produccion/${id}`, { method: 'DELETE' });
      if (response.ok) {
        showNotification('Registro eliminado.');
        fetchData('produccion', setProduccion);
      }
    } catch {
      alert('Error al conectar para eliminar.');
    }
  };

  // --- TRANSACCIONAL: INSPECCIONES ---
  const resetInspeccionForm = () => {
    setEditingInspeccionId(null);
    setIsInspeccionFormOpen(false);
    const serverNow = getServerNow();
    setInspeccionForm({
      fecha: formatDateLocal(serverNow),
      hora: serverNow.toTimeString().split(' ')[0],
      id_turno: (determinarTurnoActual(turnos, serverNow) || '').toString(),
      id_inspector: '',
      id_maquina: '',
      id_seccion: '',
      id_producto: '',
      lote: '',
      temperatura_maquina: 1100,
      observaciones: ''
    });
  };

  const handleInspeccionSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingInspeccionId 
        ? `${API_BASE_URL}/api/inspecciones/${editingInspeccionId}`
        : `${API_BASE_URL}/api/inspecciones`;

      const response = await fetch(url, {
        method: editingInspeccionId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fecha: inspeccionForm.fecha,
          hora: inspeccionForm.hora,
          id_turno: parseInt(inspeccionForm.id_turno, 10),
          id_inspector: parseInt(inspeccionForm.id_inspector, 10),
          id_maquina: parseInt(inspeccionForm.id_maquina, 10),
          id_seccion: parseInt(inspeccionForm.id_seccion, 10),
          id_producto: parseInt(inspeccionForm.id_producto, 10),
          lote: inspeccionForm.lote,
          temperatura_maquina: parseFloat(inspeccionForm.temperatura_maquina) || 0,
          observaciones: inspeccionForm.observaciones
        })
      });

      if (response.ok) {
        showNotification(editingInspeccionId ? 'Inspección actualizada.' : 'Inspección registrada.');
        resetInspeccionForm();
        fetchData('inspecciones', setInspecciones);
        fetchData('detalle_inspeccion', setDetalleInspeccion);
      } else {
        const err = await response.json();
        alert(`Error: ${err.detail}`);
      }
    } catch {
      alert('Error en conexión con el backend.');
    }
  };

  const handleDeleteInspeccion = async (id) => {
    if (!confirm('¿Seguro que desea eliminar esta inspección?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/inspecciones/${id}`, { method: 'DELETE' });
      if (response.ok) {
        showNotification('Inspección eliminada.');
        fetchData('inspecciones', setInspecciones);
        fetchData('detalle_inspeccion', setDetalleInspeccion);
      }
    } catch {
      alert('Error en conexión.');
    }
  };

  // --- TRANSACCIONAL: PARADAS ---
  const resetParadaForm = () => {
    setEditingParadaId(null);
    setIsParadaFormOpen(false);
    const serverNow = getServerNow();
    setParadaForm({
      fecha: formatDateLocal(serverNow),
      id_turno: (determinarTurnoActual(turnos, serverNow) || '').toString(),
      id_maquina: '',
      id_seccion: '',
      id_tipo_parada: '',
      hora_inicio: '',
      hora_fin: '',
      minutos_parada: 0,
      descripcion: ''
    });
  };

  const handleParadaSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingParadaId 
        ? `${API_BASE_URL}/api/paradas/${editingParadaId}`
        : `${API_BASE_URL}/api/paradas`;

      const response = await fetch(url, {
        method: editingParadaId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fecha: paradaForm.fecha,
          id_turno: parseInt(paradaForm.id_turno, 10),
          id_maquina: parseInt(paradaForm.id_maquina, 10),
          id_seccion: parseInt(paradaForm.id_seccion, 10),
          id_tipo_parada: parseInt(paradaForm.id_tipo_parada, 10),
          hora_inicio: paradaForm.hora_inicio || null,
          hora_fin: paradaForm.hora_fin || null,
          minutos_parada: parseInt(paradaForm.minutos_parada, 10) || 0,
          descripcion: paradaForm.descripcion
        })
      });

      if (response.ok) {
        showNotification(editingParadaId ? 'Parada actualizada.' : 'Parada registrada.');
        resetParadaForm();
        fetchData('paradas', setParadas);
      } else {
        const err = await response.json();
        alert(`Error: ${err.detail}`);
      }
    } catch {
      alert('Error en conexión.');
    }
  };

  const handleDeleteParada = async (id) => {
    if (!confirm('¿Seguro que desea eliminar este registro de parada?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/paradas/${id}`, { method: 'DELETE' });
      if (response.ok) {
        showNotification('Registro de parada eliminado.');
        fetchData('paradas', setParadas);
      }
    } catch {
      alert('Error de conexión.');
    }
  };

  // --- CONFIGURACIÓN DE CAMPOS PARA CRUD GENÉRICO ---
  const usuariosFields = [
    { name: 'nombre', label: 'Nombre', required: true },
    { name: 'apellido', label: 'Apellido', required: true },
    { name: 'usuario', label: 'Nombre de Usuario', required: true },
    { name: 'clave', label: 'Contraseña (Nueva)', type: 'password', required: true },
    { name: 'cargo', label: 'Cargo' },
    { name: 'rol', label: 'Rol', type: 'select', required: true, defaultValue: 'Operador', options: [
      { value: 'Administrador', label: 'Administrador' },
      { value: 'Operador', label: 'Operador' },
      { value: 'Inspector', label: 'Inspector' }
    ]},
    { name: 'estado', label: 'Estado', type: 'select', required: true, defaultValue: 'ACTIVO', options: [
      { value: 'ACTIVO', label: 'Activo' },
      { value: 'INACTIVO', label: 'Inactivo' }
    ]}
  ];
  const usuariosCols = [
    { name: 'id_usuario', label: 'ID' },
    { name: 'usuario', label: 'Usuario' },
    { name: 'nombre', label: 'Nombre' },
    { name: 'apellido', label: 'Apellido' },
    { name: 'rol', label: 'Rol' },
    { name: 'cargo', label: 'Cargo' },
    { name: 'estado', label: 'Estado', type: 'badge' }
  ];

  const turnosFields = [
    { name: 'codigo_turno', label: 'Código de Turno', required: true, placeholder: 'Ej: Turno D' },
    { name: 'hora_inicio', label: 'Hora de Inicio (HH:MM:SS)', required: true, placeholder: 'Ej: 06:00:00' },
    { name: 'hora_fin', label: 'Hora de Fin (HH:MM:SS)', required: true, placeholder: 'Ej: 14:00:00' },
    { name: 'descripcion', label: 'Descripción' }
  ];
  const turnosCols = [
    { name: 'id_turno', label: 'ID' },
    { name: 'codigo_turno', label: 'Código' },
    { name: 'hora_inicio', label: 'Inicio' },
    { name: 'hora_fin', label: 'Fin' },
    { name: 'descripcion', label: 'Descripción' }
  ];

  const gruposFields = [
    { name: 'codigo_grupo', label: 'Código de Grupo', required: true, placeholder: 'Ej: Grupo D' },
    { name: 'descripcion', label: 'Descripción' },
    { name: 'estado', label: 'Estado', type: 'select', required: true, defaultValue: 'ACTIVO', options: [
      { value: 'ACTIVO', label: 'Activo' },
      { value: 'INACTIVO', label: 'Inactivo' }
    ]}
  ];
  const gruposCols = [
    { name: 'id_grupo', label: 'ID' },
    { name: 'codigo_grupo', label: 'Código' },
    { name: 'descripcion', label: 'Descripción' },
    { name: 'estado', label: 'Estado', type: 'badge' }
  ];

  const maquinasFields = [
    { name: 'codigo', label: 'Código de Máquina', required: true, placeholder: 'Ej: MAQ-IS-04' },
    { name: 'descripcion', label: 'Descripción' },
    { name: 'cantidad_secciones', label: 'Cantidad de Secciones', type: 'number', required: true, defaultValue: '8' },
    { name: 'estado', label: 'Estado', type: 'select', required: true, defaultValue: 'ACTIVA', options: [
      { value: 'ACTIVA', label: 'Activa' },
      { value: 'INACTIVA', label: 'Inactiva' },
      { value: 'MANTENIMIENTO', label: 'Mantenimiento' }
    ]}
  ];
  const maquinasCols = [
    { name: 'id_maquina', label: 'ID' },
    { name: 'codigo', label: 'Código' },
    { name: 'descripcion', label: 'Descripción' },
    { name: 'cantidad_secciones', label: 'Secciones' },
    { name: 'estado', label: 'Estado', type: 'badge' }
  ];

  const productosFields = [
    { name: 'codigo_producto', label: 'Código de Producto', required: true, placeholder: 'Ej: PROD-CERV-250' },
    { name: 'nombre_producto', label: 'Nombre del Producto', required: true, placeholder: 'Ej: Malta 250ml' },
    { name: 'capacidad_ml', label: 'Capacidad (ml)', type: 'number' },
    { name: 'peso_teorico', label: 'Peso Teórico (g)', type: 'number' },
    { name: 'cliente', label: 'Cliente', placeholder: 'Ej: Cervecería Polar' },
    { name: 'estado', label: 'Estado', type: 'select', required: true, defaultValue: 'ACTIVO', options: [
      { value: 'ACTIVO', label: 'Activo' },
      { value: 'INACTIVO', label: 'Inactivo' }
    ]}
  ];
  const productosCols = [
    { name: 'codigo_producto', label: 'Código' },
    { name: 'nombre_producto', label: 'Nombre' },
    { name: 'capacidad_ml', label: 'Cap. (ml)' },
    { name: 'peso_teorico', label: 'Peso (g)' },
    { name: 'cliente', label: 'Cliente' },
    { name: 'estado', label: 'Estado', type: 'badge' }
  ];

  const defectosFields = [
    { name: 'codigo_defecto', label: 'Código de Defecto', placeholder: 'Ej: DEF-C006' },
    { name: 'nombre', label: 'Nombre del Defecto', required: true, placeholder: 'Ej: Grieta en base' },
    { name: 'categoria', label: 'Categoría', required: true, placeholder: 'Ej: Formación' },
    { name: 'descripcion', label: 'Descripción' },
    { name: 'criticidad', label: 'Criticidad', type: 'select', required: true, defaultValue: 'MAYOR', options: [
      { value: 'CRITICO', label: 'Crítico' },
      { value: 'MAYOR', label: 'Mayor' },
      { value: 'MENOR', label: 'Menor' }
    ]},
    { name: 'estado', label: 'Estado', type: 'select', required: true, defaultValue: 'ACTIVO', options: [
      { value: 'ACTIVO', label: 'Activo' },
      { value: 'INACTIVO', label: 'Inactivo' }
    ]}
  ];
  const defectosCols = [
    { name: 'codigo_defecto', label: 'Código' },
    { name: 'nombre', label: 'Nombre' },
    { name: 'categoria', label: 'Categoría' },
    { name: 'criticidad', label: 'Criticidad' },
    { name: 'estado', label: 'Estado', type: 'badge' }
  ];

  const inspectoresFields = [
    { name: 'cedula', label: 'Cédula', required: true, placeholder: 'Ej: V-12345678' },
    { name: 'nombre', label: 'Nombre', required: true },
    { name: 'apellido', label: 'Apellido', required: true },
    { name: 'cargo', label: 'Cargo', placeholder: 'Ej: Inspector Guardia' },
    { name: 'telefono', label: 'Teléfono' },
    { name: 'correo', label: 'Correo Electrónico', type: 'email' },
    { name: 'estado', label: 'Estado', type: 'select', required: true, defaultValue: 'ACTIVO', options: [
      { value: 'ACTIVO', label: 'Activo' },
      { value: 'INACTIVO', label: 'Inactivo' }
    ]}
  ];
  const inspectoresCols = [
    { name: 'cedula', label: 'Cédula' },
    { name: 'nombre', label: 'Nombre' },
    { name: 'apellido', label: 'Apellido' },
    { name: 'cargo', label: 'Cargo' },
    { name: 'estado', label: 'Estado', type: 'badge' }
  ];

  const moldesFields = [
    { name: 'codigo_molde', label: 'Código de Molde', required: true, placeholder: 'Ej: MOL-CERV-330' },
    { name: 'descripcion', label: 'Descripción' },
    { name: 'fecha_instalacion', label: 'Fecha de Instalación', type: 'date' },
    { name: 'vida_util_esperada', label: 'Vida Útil Esperada (G)', type: 'number', placeholder: 'Ej: 500000', defaultValue: 500000 },
    { name: 'plano_pdf', label: 'Plano del Molde (PDF)', type: 'file', accept: 'application/pdf', basePath: 'uploads/moldes' },
    { name: 'estado', label: 'Estado', type: 'select', required: true, defaultValue: 'ACTIVO', options: [
      { value: 'ACTIVO', label: 'Activo' },
      { value: 'INACTIVO', label: 'Inactivo' }
    ]}
  ];
  const moldesCols = [
    { name: 'id_molde', label: 'ID' },
    { name: 'codigo_molde', label: 'Código Molde' },
    { name: 'descripcion', label: 'Descripción' },
    { name: 'fecha_instalacion', label: 'Instalación' },
    { name: 'produccion_estimada', label: 'Prod. Estimada (G)' },
    { name: 'vida_util_restante_estimada', label: 'Vida Restante (G)' },
    { name: 'plano_pdf', label: 'Plano', type: 'file', basePath: 'uploads/moldes' },
    { name: 'estado', label: 'Estado', type: 'badge' }
  ];

  const premoldesFields = [
    { name: 'codigo_premolde', label: 'Código de Premolde', required: true, placeholder: 'Ej: PREM-CERV-330' },
    { name: 'descripcion', label: 'Descripción' },
    { name: 'fecha_instalacion', label: 'Fecha de Instalación', type: 'date' },
    { name: 'vida_util_esperada', label: 'Vida Útil Esperada (G)', type: 'number', placeholder: 'Ej: 500000', defaultValue: 500000 },
    { name: 'estado', label: 'Estado', type: 'select', required: true, defaultValue: 'ACTIVO', options: [
      { value: 'ACTIVO', label: 'Activo' },
      { value: 'INACTIVO', label: 'Inactivo' }
    ]}
  ];
  const premoldesCols = [
    { name: 'id_premolde', label: 'ID' },
    { name: 'codigo_premolde', label: 'Código Premolde' },
    { name: 'descripcion', label: 'Descripción' },
    { name: 'fecha_instalacion', label: 'Instalación' },
    { name: 'produccion_estimada', label: 'Prod. Estimada (G)' },
    { name: 'vida_util_restante_estimada', label: 'Vida Restante (G)' },
    { name: 'estado', label: 'Estado', type: 'badge' }
  ];

  const tiposParadasFields = [
    { name: 'nombre', label: 'Nombre del Tipo de Parada', required: true, placeholder: 'Ej: Fallo Mecánico' },
    { name: 'descripcion', label: 'Descripción de Parada' }
  ];
  const tiposParadasCols = [
    { name: 'id_tipo_parada', label: 'ID' },
    { name: 'nombre', label: 'Tipo Parada' },
    { name: 'descripcion', label: 'Descripción' }
  ];

  const cambiosMoldesFields = [
    { name: 'fecha', label: 'Fecha de Instalación', type: 'date', required: true },
    { name: 'id_maquina', label: 'Máquina', type: 'select', required: true, options: maquinas.filter(m => m.estado === 'ACTIVA').map(m => ({ value: m.id_maquina, label: m.codigo })) },
    { name: 'id_seccion', label: 'Sección', type: 'select', required: true, options: secciones.filter(s => s.estado === 'ACTIVA').map(s => ({ value: s.id_seccion, label: s.numero_seccion })) },
    { name: 'id_molde', label: 'Molde', type: 'select', required: true, options: moldesGlobal.filter(m => m.estado === 'ACTIVO').map(m => ({ value: m.id_molde, label: m.codigo_molde })) },
    { name: 'motivo', label: 'Motivo del Cambio', placeholder: 'Ej: Cambio programado, rotura...' },
    { name: 'observacion', label: 'Observaciones' }
  ];
  const cambiosMoldesCols = [
    { name: 'fecha', label: 'Fecha' },
    { name: 'maquina_codigo', label: 'Máquina' },
    { name: 'seccion_numero', label: 'Sección' },
    { name: 'molde_codigo', label: 'Molde' },
    { name: 'motivo', label: 'Motivo' }
  ];

  const cambiosPremoldesFields = [
    { name: 'fecha', label: 'Fecha de Instalación', type: 'date', required: true },
    { name: 'id_maquina', label: 'Máquina', type: 'select', required: true, options: maquinas.filter(m => m.estado === 'ACTIVA').map(m => ({ value: m.id_maquina, label: m.codigo })) },
    { name: 'id_seccion', label: 'Sección', type: 'select', required: true, options: secciones.filter(s => s.estado === 'ACTIVA').map(s => ({ value: s.id_seccion, label: s.numero_seccion })) },
    { name: 'id_premolde', label: 'Premolde', type: 'select', required: true, options: premoldesGlobal.filter(p => p.estado === 'ACTIVO').map(p => ({ value: p.id_premolde, label: p.codigo_premolde })) },
    { name: 'motivo', label: 'Motivo del Cambio', placeholder: 'Ej: Cambio programado, desgaste...' },
    { name: 'observacion', label: 'Observaciones' }
  ];
  const cambiosPremoldesCols = [
    { name: 'fecha', label: 'Fecha' },
    { name: 'maquina_codigo', label: 'Máquina' },
    { name: 'seccion_numero', label: 'Sección' },
    { name: 'premolde_codigo', label: 'Premolde' },
    { name: 'motivo', label: 'Motivo' }
  ];

  // PANTALLA DE LOGIN SI NO HAY SESIÓN ACTIVA
  if (!currentUser) {
    return (
      <div className="login-overlay">
        <div className="login-card">
          <div className="login-title-section">
            <Flame size={48} className="login-logo-icon" />
            <h2>Venvidrio - Acceso</h2>
            <p>Sistema Operativo Zona Caliente</p>
          </div>
          
          {loginError && (
            <div className="alert alert-danger" style={{ fontSize: '0.85rem', padding: '0.75rem 1rem' }}>
              {loginError}
            </div>
          )}
          
          <form onSubmit={handleLoginSubmit}>
            <div className="form-group">
              <label>Usuario *</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="Nombre de usuario" 
                value={loginForm.usuario}
                onChange={e => setLoginForm({ ...loginForm, usuario: e.target.value })}
                required
              />
            </div>
            
            <div className="form-group">
              <label>Contraseña *</label>
              <input 
                type="password" 
                className="form-control" 
                placeholder="••••••••" 
                value={loginForm.clave}
                onChange={e => setLoginForm({ ...loginForm, clave: e.target.value })}
                required
              />
            </div>
            
            <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1.5rem' }} disabled={loggingIn}>
              {loggingIn ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </button>
          </form>
          
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-primary)' }}>
        {/* NOTIFICACIONES */}
        {notification && (
          <div style={{ position: 'fixed', top: '20px', right: '20px', zIndex: 2000, animation: 'slideInRight 0.3s ease' }}>
            <div className={`alert alert-${notification.type}`} style={{ display: 'flex', alignItems: 'center', gap: '1rem', backdropFilter: 'blur(10px)' }}>
              <span>{notification.message}</span>
              <button onClick={() => setNotification(null)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '1.1rem' }}>&times;</button>
            </div>
          </div>
        )}

        {/* SIDEBAR FLOTANTE */}
        <Sidebar currentUser={currentUser} onLogout={handleLogout} />

        {/* CONTENIDO PRINCIPAL DE LA APLICACIÓN */}
        <div className="main-layout">
          <Routes>
            <Route path="/" element={<HomeView produccion={produccion} grupos={grupos} serverStatus={serverStatus} theme={theme} toggleTheme={toggleTheme} secciones={secciones} maquinas={maquinas} inspecciones={inspecciones} detalleInspeccion={detalleInspeccion} />} />
            
            {/* OPERACIÓN: PRODUCCIÓN */}
            <Route path="/produccion" element={
              (() => {
                const filteredProduccion = produccion.filter(p => {
                  if (prodFilterDesde && p.fecha < prodFilterDesde) return false;
                  if (prodFilterHasta && p.fecha > prodFilterHasta) return false;
                  if (prodFilterGrupo && String(p.id_grupo) !== prodFilterGrupo) return false;
                  if (prodFilterTurno && String(p.id_turno) !== prodFilterTurno) return false;
                  return true;
                });
                // Porcentajes del dashboard (EF, EP, Pérdidas, % Retenido) del rango actualmente filtrado
                const indicadoresProduccion = calcularIndicadoresProduccion(filteredProduccion);
                // Indicadores del registro cuyo modal de detalle está abierto (si hay uno)
                const indicadoresModal = produccionDetalleModal
                  ? calcularIndicadoresProduccion([produccionDetalleModal])
                  : null;
                return (
                  <>
                    {/* Cabecera para reportes impresos */}
                    <div className="print-header-container">
                      <div className="print-header-brand">Venvidrio - Zona Caliente</div>
                      <h1 className="print-header-title">Reporte de Control de Producción</h1>
                      <div className="print-header-meta">
                        <span><strong>Fecha de generación:</strong> {new Date().toLocaleString()}</span>
                        <span><strong>Generado por:</strong> {currentUser?.nombre} {currentUser?.apellido} ({currentUser?.rol})</span>
                        {(prodFilterDesde || prodFilterHasta) && (
                          <span><strong>Rango de fechas:</strong> {prodFilterDesde || 'Inicio'} al {prodFilterHasta || 'Fin'}</span>
                        )}
                        {prodFilterGrupo && (
                          <span><strong>Grupo:</strong> {grupos.find(g => String(g.id_grupo) === prodFilterGrupo)?.codigo_grupo}</span>
                        )}
                        {prodFilterTurno && (
                          <span><strong>Turno:</strong> {turnos.find(t => String(t.id_turno) === prodFilterTurno)?.codigo_turno}</span>
                        )}
                      </div>
                      <hr className="print-header-divider" />
                    </div>

                    <PageHeader title="Control de Producción" description="Registro del volumen diario de botellas y paletas empacadas." serverStatus={serverStatus} theme={theme} toggleTheme={toggleTheme} />

                    {/* PANEL: PORCENTAJES DEL DASHBOARD (PROMEDIO DEL RANGO FILTRADO) */}
                    <div className="panel-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                      <div className="panel-header" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <div>
                          <h2>Porcentajes de Rendimiento</h2>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0.25rem 0 0' }}>
                            {`Promedio global del rango filtrado (${filteredProduccion.length} registro${filteredProduccion.length === 1 ? '' : 's'})`}
                          </p>
                        </div>
                      </div>
                      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
                        <div className="stat-card">
                          <div className="stat-title">Efic. Formación (EF)</div>
                          <div className="stat-value" style={{ color: 'var(--accent-primary)' }}>{indicadoresProduccion.eficienciaFormacion.toFixed(1)}%</div>
                        </div>
                        <div className="stat-card">
                          <div className="stat-title">Efic. Empaque (EP)</div>
                          <div className="stat-value" style={{ color: 'var(--success)' }}>{indicadoresProduccion.eficienciaEmpaque.toFixed(1)}%</div>
                        </div>
                        <div className="stat-card">
                          <div className="stat-title">Pérdidas Totales</div>
                          <div className="stat-value" style={{ color: indicadoresProduccion.perdidasTotales > 5 ? 'var(--danger)' : 'var(--warning)' }}>{indicadoresProduccion.perdidasTotales.toFixed(1)}%</div>
                        </div>
                        <div className="stat-card">
                          <div className="stat-title">% Retenido</div>
                          <div className="stat-value" style={{ color: indicadoresProduccion.porcentajeRetenido > 2 ? 'var(--warning)' : 'var(--text-primary)' }}>{indicadoresProduccion.porcentajeRetenido.toFixed(2)}%</div>
                        </div>
                      </div>
                    </div>

                    <div className="main-content">
                      {/* Listado */}
                      <div className="panel-card">
                        <div className="panel-header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2>Historial de Producción</h2>
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button className="btn btn-primary" onClick={() => { resetProduccionForm(); setIsProduccionFormOpen(true); }}><PlusCircle size={14} /> Nuevo Registro</button>
                              <button className="btn btn-secondary" onClick={() => fetchData('produccion', setProduccion)}><RefreshCw size={14} /> Recargar</button>
                              <button className="btn btn-success" onClick={() => handleExportCSV('Produccion', filteredProduccion, produccionCols)} title="Exportar a CSV / Excel"><Download size={14} /> Excel</button>
                              <button className="btn btn-info" onClick={() => window.print()} title="Imprimir / Guardar PDF"><FileText size={14} /> PDF</button>
                            </div>
                          </div>
                          
                          {/* Filtros de Rango de Fechas, Grupo y Turno */}
                          <div className="filter-row" style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', background: 'rgba(255, 255, 255, 0.02)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '140px' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Desde:</span>
                              <input type="date" className="form-control" style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', height: 'auto' }} value={prodFilterDesde} onChange={e => setProdFilterDesde(e.target.value)} />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '140px' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Hasta:</span>
                              <input type="date" className="form-control" style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', height: 'auto' }} value={prodFilterHasta} onChange={e => setProdFilterHasta(e.target.value)} />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '140px' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Grupo:</span>
                              <select className="form-control" style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', height: 'auto' }} value={prodFilterGrupo} onChange={e => setProdFilterGrupo(e.target.value)}>
                                <option value="">Todos</option>
                                {grupos.map(g => <option key={g.id_grupo} value={g.id_grupo}>{g.codigo_grupo}</option>)}
                              </select>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1, minWidth: '140px' }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Turno:</span>
                              <select className="form-control" style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', height: 'auto' }} value={prodFilterTurno} onChange={e => setProdFilterTurno(e.target.value)}>
                                <option value="">Todos</option>
                                {turnos.map(t => <option key={t.id_turno} value={t.id_turno}>{t.codigo_turno}</option>)}
                              </select>
                            </div>
                            {(prodFilterDesde || prodFilterHasta || prodFilterGrupo || prodFilterTurno) && (
                              <button className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', height: 'auto' }} onClick={() => { setProdFilterDesde(''); setProdFilterHasta(''); setProdFilterGrupo(''); setProdFilterTurno(''); }}>Limpiar</button>
                            )}
                          </div>
                        </div>

                        {filteredProduccion.length === 0 ? (
                          <div className="empty-state"><p>No hay registros de producción en el rango seleccionado.</p></div>
                        ) : (
                          <div className="table-responsive">
                            <table className="table-custom">
                              <thead>
                                <tr>
                                  <th>Fecha</th>
                                  <th>Máquina</th>
                                  <th>Turno</th>
                                  <th>Grupo</th>
                                  <th>Producto</th>
                                  <th>Paletas</th>
                                  <th>Empacado (Gruesas)</th>
                                  <th>Acciones</th>
                                </tr>
                              </thead>
                              <tbody>
                                {filteredProduccion.map(p => (
                                  <tr
                                    key={p.id_produccion}
                                    className={produccionDetalleModal?.id_produccion === p.id_produccion ? 'row-selected' : ''}
                                    onClick={() => setProduccionDetalleModal(p)}
                                    style={{ cursor: 'pointer' }}
                                    title="Clic para ver el detalle completo de este registro"
                                  >
                                    <td>{p.fecha}</td>
                                    <td><strong>{p.maquina_codigo}</strong></td>
                                    <td>{p.turno_codigo}</td>
                                    <td>{p.grupo_codigo || '-'}</td>
                                    <td>{p.producto_nombre}</td>
                                    <td>{p.paletas_producidas}</td>
                                    <td>{p.gruesas_empacadas} / {p.gruesas_producidas}</td>
                                    <td>
                                      <button className="btn-icon edit" onClick={(e) => {
                                        e.stopPropagation();
                                        setEditingProduccionId(p.id_produccion);
                                        setIsProduccionFormOpen(true);
                                        setProduccionForm({
                                          fecha: p.fecha, id_turno: p.id_turno, id_maquina: p.id_maquina, id_producto: p.id_producto, id_usuario: p.id_usuario,
                                          id_grupo: p.id_grupo || '',
                                          paletas_producidas: p.paletas_producidas, gruesas_producidas: p.gruesas_producidas,
                                          gruesas_empacadas: p.gruesas_empacadas, gruesas_retenidas: p.gruesas_retenidas,
                                          observaciones: p.observaciones || ''
                                        });
                                      }} title="Editar Registro"><Pencil size={14} /></button>
                                      {currentUser?.rol === 'Administrador' && (
                                        <button className="btn-icon delete" onClick={(e) => { e.stopPropagation(); handleDeleteProduccion(p.id_produccion); }} title="Eliminar Registro"><Trash2 size={14} /></button>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Formulario */}
                      {isProduccionFormOpen && (
                      <div className="modal-overlay" onClick={resetProduccionForm}>
                        <div
                          className="modal-content form-modal-content"
                          onClick={event => event.stopPropagation()}
                          role="dialog"
                          aria-modal="true"
                          aria-labelledby="produccion-form-title"
                        >
                          <button type="button" className="modal-close-btn" onClick={resetProduccionForm} aria-label="Cerrar formulario"><X size={16} /></button>
                        <h2 id="produccion-form-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                          {editingProduccionId ? <><Pencil size={18} /> Editar Producción</> : <><PlusCircle size={18} /> Registrar Producción</>}
                        </h2>
                        <form onSubmit={handleProduccionSubmit}>
                          <div className="form-group">
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <label style={{ margin: 0 }}>Fecha de Operación *</label>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                Servidor: {formatDateLocal(getServerNow())}
                              </span>
                            </div>
                            <input
                              type="date"
                              className="form-control"
                              value={produccionForm.fecha}
                              max={formatDateLocal(getServerNow())}
                              onChange={handleFechaProduccionChange}
                              required
                            />
                          </div>
                          <div className="form-row">
                            <div className="form-group">
                              <label>Máquina IS *</label>
                              <select className="form-control" value={produccionForm.id_maquina} onChange={e => setProduccionForm({ ...produccionForm, id_maquina: e.target.value })} required>
                                <option value="">-- Seleccionar --</option>
                                {maquinas.filter(m => m.estado !== 'INACTIVA').map(m => <option key={m.id_maquina} value={m.id_maquina}>{m.codigo}</option>)}
                              </select>
                            </div>
                            <div className="form-group">
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                                <label style={{ margin: 0 }}>Turno *</label>
                                {produccionForm.id_turno && (() => {
                                  const tSel = turnos.find(t => String(t.id_turno) === String(produccionForm.id_turno));
                                  const est = getEstadoTurno(tSel, produccionForm.fecha, getServerNow(), turnos);
                                  if (est.status === 'CURRENT') {
                                    return (
                                      <span style={{ fontSize: '0.72rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}>
                                        <CheckCircle2 size={12} /> Vigente (Servidor)
                                      </span>
                                    );
                                  } else if (est.status === 'PAST') {
                                    return (
                                      <span style={{ fontSize: '0.72rem', color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}>
                                        <Clock size={12} /> Turno Pasado
                                      </span>
                                    );
                                  }
                                  return null;
                                })()}
                              </div>
                              <select
                                className="form-control"
                                value={produccionForm.id_turno}
                                onChange={handleTurnoChange}
                                required
                              >
                                <option value="">-- Seleccionar Turno --</option>
                                {turnos.map(t => {
                                  const est = getEstadoTurno(t, produccionForm.fecha, getServerNow(), turnos);
                                  let tag = '';
                                  if (est.status === 'CURRENT') tag = ' [Vigente]';
                                  else if (est.status === 'PAST') tag = ' [Pasado]';
                                  else if (est.status === 'FUTURE') tag = ' [Futuro - No permitido]';

                                  return (
                                    <option
                                      key={t.id_turno}
                                      value={t.id_turno}
                                      disabled={est.status === 'FUTURE'}
                                    >
                                      {t.codigo_turno} ({t.hora_inicio?.slice(0, 5)} - {t.hora_fin?.slice(0, 5)}){tag}
                                    </option>
                                  );
                                })}
                              </select>
                            </div>
                          </div>

                          {/* Notificación visual informativa cuando se está registrando un turno pasado */}
                          {(() => {
                            const tSel = turnos.find(t => String(t.id_turno) === String(produccionForm.id_turno));
                            const est = getEstadoTurno(tSel, produccionForm.fecha, getServerNow(), turnos);
                            const idTurnoActual = determinarTurnoActual(turnos, getServerNow());
                            const tActual = turnos.find(t => String(t.id_turno) === String(idTurnoActual));

                            if (est.status === 'PAST') {
                              return (
                                <div style={{
                                  marginTop: '-0.35rem',
                                  marginBottom: '1rem',
                                  padding: '0.6rem 0.85rem',
                                  backgroundColor: 'rgba(245, 158, 11, 0.12)',
                                  border: '1px solid rgba(245, 158, 11, 0.35)',
                                  borderRadius: '6px',
                                  fontSize: '0.8rem',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '0.5rem',
                                  color: 'var(--text-primary)'
                                }}>
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                                    <AlertTriangle size={15} color="#f59e0b" style={{ flexShrink: 0 }} />
                                    <span>
                                      Registrando para turno anterior: <strong>{tSel?.codigo_turno}</strong>. Turno actual del servidor: <strong>{tActual?.codigo_turno || 'No definido'}</strong>.
                                    </span>
                                  </div>
                                  {tActual && (
                                    <button
                                      type="button"
                                      className="btn btn-secondary btn-sm"
                                      style={{ padding: '0.2rem 0.55rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}
                                      onClick={() => setProduccionForm(prev => ({ ...prev, id_turno: tActual.id_turno.toString() }))}
                                    >
                                      Volver al actual
                                    </button>
                                  )}
                                </div>
                              );
                            }
                            return null;
                          })()}
                          <div className="form-row">
                            <div className="form-group">
                              <label>Grupo de Producción</label>
                              <select className="form-control" value={produccionForm.id_grupo} onChange={e => setProduccionForm({ ...produccionForm, id_grupo: e.target.value })}>
                                <option value="">-- Sin asignar --</option>
                                {grupos.filter(g => g.estado !== 'INACTIVO').map(g => <option key={g.id_grupo} value={g.id_grupo}>{g.codigo_grupo}</option>)}
                              </select>
                            </div>
                            <div className="form-group">
                              <label>Producto *</label>
                              <select className="form-control" value={produccionForm.id_producto} onChange={e => setProduccionForm({ ...produccionForm, id_producto: e.target.value })} required>
                                <option value="">-- Seleccionar --</option>
                                {productos.map(p => <option key={p.id_producto} value={p.id_producto}>{p.nombre_producto}</option>)}
                              </select>
                            </div>
                          </div>
                          <div className="form-group">
                            <label>Usuario Operador *</label>
                            <select className="form-control" value={produccionForm.id_usuario} onChange={e => setProduccionForm({ ...produccionForm, id_usuario: e.target.value })} required>
                              <option value="">-- Seleccionar --</option>
                              {usuarios.map(u => <option key={u.id_usuario} value={u.id_usuario}>{u.usuario} ({u.nombre})</option>)}
                            </select>
                          </div>
                          <div className="form-row">
                            <div className="form-group">
                              <label>Paletas Producidas</label>
                              <input type="number" step="0.1" className="form-control" value={produccionForm.paletas_producidas} onChange={e => setProduccionForm({ ...produccionForm, paletas_producidas: parseFloat(e.target.value) || 0 })} />
                            </div>
                            <div className="form-group">
                              <label>Gruesas Producidas</label>
                              <input type="number" className="form-control" value={produccionForm.gruesas_producidas} onChange={e => setProduccionForm({ ...produccionForm, gruesas_producidas: parseFloat(e.target.value) || 0 })} />
                            </div>
                          </div>
                          <div className="form-row">
                            <div className="form-group">
                              <label>Gruesas Empacadas</label>
                              <input type="number" className="form-control" value={produccionForm.gruesas_empacadas} onChange={e => setProduccionForm({ ...produccionForm, gruesas_empacadas: parseFloat(e.target.value) || 0 })} />
                            </div>
                            <div className="form-group">
                              <label>Gruesas Retenidas</label>
                              <input type="number" className="form-control" value={produccionForm.gruesas_retenidas} onChange={e => setProduccionForm({ ...produccionForm, gruesas_retenidas: parseFloat(e.target.value) || 0 })} />
                            </div>
                          </div>
                          <div className="form-group">
                            <label>Observaciones de Operación</label>
                            <textarea className="form-control" rows="3" value={produccionForm.observaciones} onChange={e => setProduccionForm({ ...produccionForm, observaciones: e.target.value })} placeholder="Fugas, fallos mecánicos, etc..."></textarea>
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{editingProduccionId ? 'Guardar Cambios' : 'Registrar Producción'}</button>
                            <button type="button" className="btn btn-secondary" onClick={resetProduccionForm}>Cancelar</button>
                          </div>
                        </form>
                        </div>
                      </div>
                      )}

                      {/* MODAL DE CONFIRMACIÓN PARA CAMBIO A TURNO PASADO */}
                      {turnoConfirmModal.isOpen && (
                        <div className="modal-overlay" style={{ zIndex: 1200 }} onClick={handleCancelarCambioTurno}>
                          <div
                            className="modal-content"
                            style={{ maxWidth: '480px', padding: '1.75rem' }}
                            onClick={e => e.stopPropagation()}
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="confirm-turno-title"
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                              <div style={{
                                width: '42px',
                                height: '42px',
                                borderRadius: '50%',
                                backgroundColor: 'rgba(245, 158, 11, 0.15)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#f59e0b',
                                flexShrink: 0
                              }}>
                                <AlertTriangle size={22} />
                              </div>
                              <div>
                                <h3 id="confirm-turno-title" style={{ margin: 0, fontSize: '1.15rem' }}>Confirmar Turno Pasado</h3>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                  Registro extemporáneo de producción
                                </p>
                              </div>
                            </div>

                            <div style={{
                              backgroundColor: 'rgba(255, 255, 255, 0.04)',
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                              borderRadius: '8px',
                              padding: '1rem',
                              marginBottom: '1.25rem',
                              fontSize: '0.88rem',
                              lineHeight: '1.5'
                            }}>
                              <p style={{ margin: '0 0 0.75rem 0' }}>
                                Ha seleccionado el <strong>{turnoConfirmModal.nuevoTurno?.codigo_turno}</strong> ({turnoConfirmModal.nuevoTurno?.hora_inicio?.slice(0, 5)} - {turnoConfirmModal.nuevoTurno?.hora_fin?.slice(0, 5)}), el cual <strong>ya culminó</strong>.
                              </p>
                              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                                <div>📅 <strong>Fecha de operación:</strong> {turnoConfirmModal.fecha}</div>
                                <div>⏱️ <strong>Turno vigente según servidor:</strong> {turnoConfirmModal.turnoActualServidor?.codigo_turno || 'Sin turno activo'} ({getServerNow().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})</div>
                              </div>
                            </div>

                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                              ¿Desea confirmar el cambio para registrar la producción de este turno anterior? (Nota: no se permite registrar turnos futuros).
                            </p>

                            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                              <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={handleCancelarCambioTurno}
                              >
                                Cancelar
                              </button>
                              <button
                                type="button"
                                className="btn btn-primary"
                                style={{ backgroundColor: '#f59e0b', borderColor: '#d97706', color: '#fff' }}
                                onClick={handleConfirmarCambioTurno}
                              >
                                Confirmar Cambio
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* MODAL: DETALLE COMPLETO Y ESTADÍSTICA DEL REGISTRO SELECCIONADO */}
                    {produccionDetalleModal && (
                      <div className="modal-overlay" onClick={() => setProduccionDetalleModal(null)}>
                        <div className="modal-content" style={{ maxWidth: '640px' }} onClick={e => e.stopPropagation()}>
                          <button className="modal-close-btn" onClick={() => setProduccionDetalleModal(null)} aria-label="Cerrar modal"><X size={16} /></button>
                          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                            <TrendingUp size={18} /> Detalle de Producción
                          </h2>
                          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: '0 0 1.5rem' }}>
                            {produccionDetalleModal.fecha} · {produccionDetalleModal.maquina_codigo} · {produccionDetalleModal.turno_codigo}
                          </p>

                          {/* Estadística del registro */}
                          <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.75rem' }}>
                            <div className="stat-card" style={{ padding: '1rem' }}>
                              <div className="stat-title" style={{ fontSize: '0.7rem' }}>Efic. Formación</div>
                              <div className="stat-value" style={{ fontSize: '1.4rem', color: 'var(--accent-primary)' }}>{indicadoresModal.eficienciaFormacion.toFixed(1)}%</div>
                            </div>
                            <div className="stat-card" style={{ padding: '1rem' }}>
                              <div className="stat-title" style={{ fontSize: '0.7rem' }}>Efic. Empaque</div>
                              <div className="stat-value" style={{ fontSize: '1.4rem', color: 'var(--success)' }}>{indicadoresModal.eficienciaEmpaque.toFixed(1)}%</div>
                            </div>
                            <div className="stat-card" style={{ padding: '1rem' }}>
                              <div className="stat-title" style={{ fontSize: '0.7rem' }}>Pérdidas</div>
                              <div className="stat-value" style={{ fontSize: '1.4rem', color: indicadoresModal.perdidasTotales > 5 ? 'var(--danger)' : 'var(--warning)' }}>{indicadoresModal.perdidasTotales.toFixed(1)}%</div>
                            </div>
                            <div className="stat-card" style={{ padding: '1rem' }}>
                              <div className="stat-title" style={{ fontSize: '0.7rem' }}>% Retenido</div>
                              <div className="stat-value" style={{ fontSize: '1.4rem', color: indicadoresModal.porcentajeRetenido > 2 ? 'var(--warning)' : 'var(--text-primary)' }}>{indicadoresModal.porcentajeRetenido.toFixed(2)}%</div>
                            </div>
                          </div>

                          {/* Información completa del objeto */}
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem 1.5rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
                            {[
                              ['Fecha', produccionDetalleModal.fecha],
                              ['Máquina', produccionDetalleModal.maquina_codigo],
                              ['Turno', produccionDetalleModal.turno_codigo],
                              ['Grupo', produccionDetalleModal.grupo_codigo || 'Sin asignar'],
                              ['Producto', produccionDetalleModal.producto_nombre],
                              ['Molde', produccionDetalleModal.molde_codigo || '-'],
                              ['Usuario Operador', produccionDetalleModal.usuario_nombre],
                              ['Paletas Producidas', produccionDetalleModal.paletas_producidas],
                              ['Gruesas Producidas', produccionDetalleModal.gruesas_producidas],
                              ['Gruesas Empacadas', produccionDetalleModal.gruesas_empacadas],
                              ['Gruesas Retenidas', produccionDetalleModal.gruesas_retenidas],
                              ['Paletas Retenidas', produccionDetalleModal.paletas_retenidas ?? '-'],
                            ].map(([label, value]) => (
                              <div key={label}>
                                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>{label}</div>
                                <div style={{ fontSize: '0.95rem', color: 'var(--text-primary)', fontWeight: 600 }}>{value}</div>
                              </div>
                            ))}
                          </div>

                          {produccionDetalleModal.observaciones && (
                            <div style={{ marginTop: '1.25rem' }}>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>Observaciones</div>
                              <div style={{ fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.5 }}>{produccionDetalleModal.observaciones}</div>
                            </div>
                          )}

                          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.75rem' }}>
                            <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => {
                              const p = produccionDetalleModal;
                              setEditingProduccionId(p.id_produccion);
                              setIsProduccionFormOpen(true);
                              setProduccionForm({
                                fecha: p.fecha, id_turno: p.id_turno, id_maquina: p.id_maquina, id_producto: p.id_producto, id_usuario: p.id_usuario,
                                id_grupo: p.id_grupo || '',
                                paletas_producidas: p.paletas_producidas, gruesas_producidas: p.gruesas_producidas,
                                gruesas_empacadas: p.gruesas_empacadas, gruesas_retenidas: p.gruesas_retenidas,
                                observaciones: p.observaciones || ''
                              });
                              setProduccionDetalleModal(null);
                            }}><Pencil size={14} /> Editar Registro</button>
                            <button type="button" className="btn btn-secondary" onClick={() => setProduccionDetalleModal(null)}>Cerrar</button>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                );
              })()
            } />

            {/* OPERACIÓN: INSPECCIONES */}
            <Route path="/inspecciones" element={
              (() => {
                const filteredInspecciones = inspecciones.filter(i => {
                  if (inspFilterDesde && i.fecha < inspFilterDesde) return false;
                  if (inspFilterHasta && i.fecha > inspFilterHasta) return false;
                  return true;
                });
                return (
                  <>
                    {/* Cabecera para reportes impresos */}
                    <div className="print-header-container">
                      <div className="print-header-brand">Venvidrio - Zona Caliente</div>
                      <h1 className="print-header-title">Reporte de Inspecciones de Calidad</h1>
                      <div className="print-header-meta">
                        <span><strong>Fecha de generación:</strong> {new Date().toLocaleString()}</span>
                        <span><strong>Generado por:</strong> {currentUser?.nombre} {currentUser?.apellido} ({currentUser?.rol})</span>
                        {(inspFilterDesde || inspFilterHasta) && (
                          <span><strong>Rango de fechas:</strong> {inspFilterDesde || 'Inicio'} al {inspFilterHasta || 'Fin'}</span>
                        )}
                      </div>
                      <hr className="print-header-divider" />
                    </div>

                    <PageHeader title="Inspecciones de Calidad" description="Registro de fisuras, defectos y temperatura en Zona Caliente." serverStatus={serverStatus} theme={theme} toggleTheme={toggleTheme} />
                    <div className="main-content">
                      {/* Listado */}
                      <div className="panel-card">
                        <div className="panel-header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2>Controles de Calidad</h2>
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                              <button className="btn btn-primary" onClick={() => { resetInspeccionForm(); setIsInspeccionFormOpen(true); }}><PlusCircle size={14} /> Nueva Inspección</button>
                              <button className="btn btn-secondary" onClick={() => fetchData('inspecciones', setInspecciones)}><RefreshCw size={14} /> Recargar</button>
                              <button className="btn btn-success" onClick={() => handleExportCSV('Inspecciones', filteredInspecciones, inspeccionesCols)} title="Exportar a CSV / Excel"><Download size={14} /> Excel</button>
                              <button className="btn btn-info" onClick={() => window.print()} title="Imprimir / Guardar PDF"><FileText size={14} /> PDF</button>
                            </div>
                          </div>
                          
                          {/* Filtros de Rango de Fechas */}
                          <div className="filter-row" style={{ display: 'flex', gap: '1rem', alignItems: 'center', background: 'rgba(255, 255, 255, 0.02)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Desde:</span>
                              <input type="date" className="form-control" style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', height: 'auto' }} value={inspFilterDesde} onChange={e => setInspFilterDesde(e.target.value)} />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Hasta:</span>
                              <input type="date" className="form-control" style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', height: 'auto' }} value={inspFilterHasta} onChange={e => setInspFilterHasta(e.target.value)} />
                            </div>
                            {(inspFilterDesde || inspFilterHasta) && (
                              <button className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', height: 'auto' }} onClick={() => { setInspFilterDesde(''); setInspFilterHasta(''); }}>Limpiar</button>
                            )}
                          </div>
                        </div>

                        {filteredInspecciones.length === 0 ? (
                          <div className="empty-state"><p>No hay inspecciones registradas en el rango seleccionado.</p></div>
                        ) : (
                          <div className="table-responsive">
                            <table className="table-custom">
                              <thead>
                                <tr>
                                  <th>Fecha/Hora</th>
                                  <th>Máquina/Sec.</th>
                                  <th>Inspector</th>
                                  <th>Producto</th>
                                  <th>Lote</th>
                                  <th>Temp. (°C)</th>
                                  <th>Acciones</th>
                                </tr>
                              </thead>
                              <tbody>
                                {filteredInspecciones.map(i => (
                                  <tr key={i.id_inspeccion}>
                                    <td>{i.fecha} {i.hora}</td>
                                    <td><strong>{i.maquina_codigo}</strong> - Sec. {i.seccion_numero}</td>
                                    <td>{i.inspector_nombre}</td>
                                    <td>{i.producto_nombre}</td>
                                    <td>{i.lote}</td>
                                    <td>{i.temperatura_maquina}°C</td>
                                    <td>
                                      <button className="btn-icon edit" onClick={() => {
                                        setEditingInspeccionId(i.id_inspeccion);
                                        setIsInspeccionFormOpen(true);
                                        setInspeccionForm({
                                          fecha: i.fecha, hora: i.hora, id_turno: i.id_turno, id_inspector: i.id_inspector,
                                          id_maquina: i.id_maquina, id_seccion: i.id_seccion, id_producto: i.id_producto,
                                          lote: i.lote || '', temperatura_maquina: i.temperatura_maquina, observaciones: i.observaciones || ''
                                        });
                                      }} title="Editar Registro"><Pencil size={14} /></button>
                                      {currentUser?.rol === 'Administrador' && (
                                        <button className="btn-icon delete" onClick={() => handleDeleteInspeccion(i.id_inspeccion)} title="Eliminar Registro"><Trash2 size={14} /></button>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Formulario */}
                      {isInspeccionFormOpen && (
                      <div className="modal-overlay" onClick={resetInspeccionForm}>
                        <div
                          className="modal-content form-modal-content"
                          onClick={event => event.stopPropagation()}
                          role="dialog"
                          aria-modal="true"
                          aria-labelledby="inspeccion-form-title"
                        >
                          <button type="button" className="modal-close-btn" onClick={resetInspeccionForm} aria-label="Cerrar formulario"><X size={16} /></button>
                        <h2 id="inspeccion-form-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                          {editingInspeccionId ? <><Pencil size={18} /> Editar Control</> : <><PlusCircle size={18} /> Registrar Control</>}
                        </h2>
                        <form onSubmit={handleInspeccionSubmit}>
                          <div className="form-row">
                            <div className="form-group">
                              <label>Fecha *</label>
                              <input
                                type="date"
                                className="form-control"
                                value={inspeccionForm.fecha}
                                max={formatDateLocal(getServerNow())}
                                onChange={e => {
                                  const nf = e.target.value;
                                  if (nf > formatDateLocal(getServerNow())) {
                                    showNotification('No se permite seleccionar fecha futura.', 'error');
                                    return;
                                  }
                                  setInspeccionForm({ ...inspeccionForm, fecha: nf });
                                }}
                                required
                              />
                            </div>
                            <div className="form-group">
                              <label>Hora *</label>
                              <input type="text" className="form-control" value={inspeccionForm.hora} onChange={e => setInspeccionForm({ ...inspeccionForm, hora: e.target.value })} required />
                            </div>
                          </div>
                          <div className="form-row">
                            <div className="form-group">
                              <label>Máquina IS *</label>
                              <select className="form-control" value={inspeccionForm.id_maquina} onChange={e => setInspeccionForm({ ...inspeccionForm, id_maquina: e.target.value, id_seccion: '' })} required>
                                <option value="">-- Seleccionar --</option>
                                {maquinas.map(m => <option key={m.id_maquina} value={m.id_maquina}>{m.codigo}</option>)}
                              </select>
                            </div>
                            <div className="form-group">
                              <label>Sección de Máquina *</label>
                              <select className="form-control" value={inspeccionForm.id_seccion} onChange={e => setInspeccionForm({ ...inspeccionForm, id_seccion: e.target.value })} required disabled={!inspeccionForm.id_maquina}>
                                <option value="">-- Seleccionar Sección --</option>
                                {secciones.filter(s => s.id_maquina === parseInt(inspeccionForm.id_maquina, 10)).map(s => (
                                  <option key={s.id_seccion} value={s.id_seccion}>Sección #{s.numero_seccion}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div className="form-row">
                            <div className="form-group">
                              <label>Turno *</label>
                              <select className="form-control" value={inspeccionForm.id_turno} onChange={e => setInspeccionForm({ ...inspeccionForm, id_turno: e.target.value })} required>
                                <option value="">-- Seleccionar --</option>
                                {turnos.map(t => {
                                  const est = getEstadoTurno(t, inspeccionForm.fecha, getServerNow(), turnos);
                                  let tag = '';
                                  if (est.status === 'CURRENT') tag = ' [Vigente]';
                                  else if (est.status === 'PAST') tag = ' [Pasado]';
                                  else if (est.status === 'FUTURE') tag = ' [Futuro - No permitido]';
                                  return (
                                    <option key={t.id_turno} value={t.id_turno} disabled={est.status === 'FUTURE'}>
                                      {t.codigo_turno}{tag}
                                    </option>
                                  );
                                })}
                              </select>
                            </div>
                            <div className="form-group">
                              <label>Inspector de Guardia *</label>
                              <select className="form-control" value={inspeccionForm.id_inspector} onChange={e => setInspeccionForm({ ...inspeccionForm, id_inspector: e.target.value })} required>
                                <option value="">-- Seleccionar --</option>
                                {inspectores.map(i => <option key={i.id_inspector} value={i.id_inspector}>{i.nombre} {i.apellido}</option>)}
                              </select>
                            </div>
                          </div>
                          <div className="form-row">
                            <div className="form-group">
                              <label>Producto *</label>
                              <select className="form-control" value={inspeccionForm.id_producto} onChange={e => setInspeccionForm({ ...inspeccionForm, id_producto: e.target.value })} required>
                                <option value="">-- Seleccionar --</option>
                                {productos.map(p => <option key={p.id_producto} value={p.id_producto}>{p.nombre_producto}</option>)}
                              </select>
                            </div>
                            <div className="form-group">
                              <label>Lote de Producción</label>
                              <input type="text" className="form-control" value={inspeccionForm.lote} onChange={e => setInspeccionForm({ ...inspeccionForm, lote: e.target.value })} placeholder="Ej: L10-A" />
                            </div>
                          </div>
                          <div className="form-group">
                            <label>Temperatura Molde / Gota (°C)</label>
                            <input type="number" className="form-control" value={inspeccionForm.temperatura_maquina} onChange={e => setInspeccionForm({ ...inspeccionForm, temperatura_maquina: parseFloat(e.target.value) || 0 })} />
                          </div>
                          <div className="form-group">
                            <label>Observaciones Físicas</label>
                            <textarea className="form-control" rows="3" value={inspeccionForm.observaciones} onChange={e => setInspeccionForm({ ...inspeccionForm, observaciones: e.target.value })} placeholder="Ej: corona incompleta, fisura en base..."></textarea>
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{editingInspeccionId ? 'Guardar Cambios' : 'Registrar Inspección'}</button>
                            <button type="button" className="btn btn-secondary" onClick={resetInspeccionForm}>Cancelar</button>
                          </div>
                        </form>
                        </div>
                      </div>
                      )}
                    </div>
                  </>
                );
              })()
            } />

            {/* OPERACIÓN: PARADAS */}
            <Route path="/paradas" element={
              (() => {
                const filteredParadas = paradas.filter(p => {
                  if (paraFilterDesde && p.fecha < paraFilterDesde) return false;
                  if (paraFilterHasta && p.fecha > paraFilterHasta) return false;
                  return true;
                });
                return (
                  <>
                    {/* Cabecera para reportes impresos */}
                    <div className="print-header-container">
                      <div className="print-header-brand">Venvidrio - Zona Caliente</div>
                      <h1 className="print-header-title">Reporte de Control de Tiempos de Parada</h1>
                      <div className="print-header-meta">
                        <span><strong>Fecha de generación:</strong> {new Date().toLocaleString()}</span>
                        <span><strong>Generado por:</strong> {currentUser?.nombre} {currentUser?.apellido} ({currentUser?.rol})</span>
                        {(paraFilterDesde || paraFilterHasta) && (
                          <span><strong>Rango de fechas:</strong> {paraFilterDesde || 'Inicio'} al {paraFilterHasta || 'Fin'}</span>
                        )}
                      </div>
                      <hr className="print-header-divider" />
                    </div>

                    <PageHeader title="Tiempos de Parada" description="Registro de detención por sección IS en máquina formadora." serverStatus={serverStatus} theme={theme} toggleTheme={toggleTheme} />
                    <div className="main-content">
                      {/* Listado */}
                      <div className="panel-card">
                        <div className="panel-header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2>Control de Tiempos de Parada</h2>
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                              <button className="btn btn-primary" onClick={() => { resetParadaForm(); setIsParadaFormOpen(true); }}><PlusCircle size={14} /> Nueva Parada</button>
                              <button className="btn btn-secondary" onClick={() => fetchData('paradas', setParadas)}><RefreshCw size={14} /> Recargar</button>
                              <button className="btn btn-success" onClick={() => handleExportCSV('Paradas', filteredParadas, paradasCols)} title="Exportar a CSV / Excel"><Download size={14} /> Excel</button>
                              <button className="btn btn-info" onClick={() => window.print()} title="Imprimir / Guardar PDF"><FileText size={14} /> PDF</button>
                            </div>
                          </div>
                          
                          {/* Filtros de Rango de Fechas */}
                          <div className="filter-row" style={{ display: 'flex', gap: '1rem', alignItems: 'center', background: 'rgba(255, 255, 255, 0.02)', padding: '0.5rem 0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Desde:</span>
                              <input type="date" className="form-control" style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', height: 'auto' }} value={paraFilterDesde} onChange={e => setParaFilterDesde(e.target.value)} />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flex: 1 }}>
                              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Hasta:</span>
                              <input type="date" className="form-control" style={{ padding: '0.3rem 0.5rem', fontSize: '0.8rem', height: 'auto' }} value={paraFilterHasta} onChange={e => setParaFilterHasta(e.target.value)} />
                            </div>
                            {(paraFilterDesde || paraFilterHasta) && (
                              <button className="btn btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', height: 'auto' }} onClick={() => { setParaFilterDesde(''); setParaFilterHasta(''); }}>Limpiar</button>
                            )}
                          </div>
                        </div>

                        {filteredParadas.length === 0 ? (
                          <div className="empty-state"><p>No se registran paradas de secciones en el rango seleccionado.</p></div>
                        ) : (
                          <div className="table-responsive">
                            <table className="table-custom">
                              <thead>
                                <tr>
                                  <th>Fecha</th>
                                  <th>Máquina / Secc.</th>
                                  <th>Tipo Parada</th>
                                  <th>Minutos</th>
                                  <th>Detalle</th>
                                  <th>Acciones</th>
                                </tr>
                              </thead>
                              <tbody>
                                {filteredParadas.map(p => (
                                  <tr key={p.id_parada}>
                                    <td>{p.fecha}</td>
                                    <td><strong>{p.maquina_codigo}</strong> - Secc. {p.seccion_numero}</td>
                                    <td><span className="badge badge-warning">{p.tipo_parada_nombre}</span></td>
                                    <td><strong>{p.minutos_parada} min</strong></td>
                                    <td>{p.descripcion}</td>
                                    <td>
                                      <button className="btn-icon edit" onClick={() => {
                                        setEditingParadaId(p.id_parada);
                                        setIsParadaFormOpen(true);
                                        setParadaForm({
                                          fecha: p.fecha, id_turno: p.id_turno, id_maquina: p.id_maquina, id_seccion: p.id_seccion,
                                          id_tipo_parada: p.id_tipo_parada, hora_inicio: p.hora_inicio ? p.hora_inicio.substring(0, 16) : '',
                                          hora_fin: p.hora_fin ? p.hora_fin.substring(0, 16) : '', minutos_parada: p.minutos_parada,
                                          descripcion: p.descripcion || ''
                                        });
                                      }} title="Editar Registro"><Pencil size={14} /></button>
                                      {currentUser?.rol === 'Administrador' && (
                                        <button className="btn-icon delete" onClick={() => handleDeleteParada(p.id_parada)} title="Eliminar Registro"><Trash2 size={14} /></button>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Formulario */}
                      {isParadaFormOpen && (
                      <div className="modal-overlay" onClick={resetParadaForm}>
                        <div
                          className="modal-content form-modal-content"
                          onClick={event => event.stopPropagation()}
                          role="dialog"
                          aria-modal="true"
                          aria-labelledby="parada-form-title"
                        >
                          <button type="button" className="modal-close-btn" onClick={resetParadaForm} aria-label="Cerrar formulario"><X size={16} /></button>
                        <h2 id="parada-form-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                          {editingParadaId ? <><Pencil size={18} /> Editar Parada</> : <><PlusCircle size={18} /> Registrar Parada</>}
                        </h2>
                        <form onSubmit={handleParadaSubmit}>
                          <div className="form-group">
                            <label>Fecha del Evento *</label>
                            <input
                              type="date"
                              className="form-control"
                              value={paradaForm.fecha}
                              max={formatDateLocal(getServerNow())}
                              onChange={e => {
                                const nf = e.target.value;
                                if (nf > formatDateLocal(getServerNow())) {
                                  showNotification('No se permite seleccionar fecha futura.', 'error');
                                  return;
                                }
                                setParadaForm({ ...paradaForm, fecha: nf });
                              }}
                              required
                            />
                          </div>
                          <div className="form-row">
                            <div className="form-group">
                              <label>Máquina IS *</label>
                              <select className="form-control" value={paradaForm.id_maquina} onChange={e => setParadaForm({ ...paradaForm, id_maquina: e.target.value, id_seccion: '' })} required>
                                <option value="">-- Seleccionar --</option>
                                {maquinas.map(m => <option key={m.id_maquina} value={m.id_maquina}>{m.codigo}</option>)}
                              </select>
                            </div>
                            <div className="form-group">
                              <label>Sección Afectada *</label>
                              <select className="form-control" value={paradaForm.id_seccion} onChange={e => setParadaForm({ ...paradaForm, id_seccion: e.target.value })} required disabled={!paradaForm.id_maquina}>
                                <option value="">-- Seleccionar --</option>
                                {secciones.filter(s => s.id_maquina === parseInt(paradaForm.id_maquina, 10)).map(s => (
                                  <option key={s.id_seccion} value={s.id_seccion}>Sección #{s.numero_seccion}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div className="form-row">
                            <div className="form-group">
                              <label>Turno *</label>
                              <select className="form-control" value={paradaForm.id_turno} onChange={e => setParadaForm({ ...paradaForm, id_turno: e.target.value })} required>
                                <option value="">-- Seleccionar --</option>
                                {turnos.map(t => {
                                  const est = getEstadoTurno(t, paradaForm.fecha, getServerNow(), turnos);
                                  let tag = '';
                                  if (est.status === 'CURRENT') tag = ' [Vigente]';
                                  else if (est.status === 'PAST') tag = ' [Pasado]';
                                  else if (est.status === 'FUTURE') tag = ' [Futuro - No permitido]';
                                  return (
                                    <option key={t.id_turno} value={t.id_turno} disabled={est.status === 'FUTURE'}>
                                      {t.codigo_turno}{tag}
                                    </option>
                                  );
                                })}
                              </select>
                            </div>
                            <div className="form-group">
                              <label>Tipo de Parada *</label>
                              <select className="form-control" value={paradaForm.id_tipo_parada} onChange={e => setParadaForm({ ...paradaForm, id_tipo_parada: e.target.value })} required>
                                <option value="">-- Seleccionar --</option>
                                {tiposParadas.map(tp => <option key={tp.id_tipo_parada} value={tp.id_tipo_parada}>{tp.nombre}</option>)}
                              </select>
                            </div>
                          </div>
                          <div className="form-row">
                            <div className="form-group">
                              <label>Hora Inicio</label>
                              <input type="datetime-local" className="form-control" value={paradaForm.hora_inicio} onChange={e => setParadaForm({ ...paradaForm, hora_inicio: e.target.value })} />
                            </div>
                            <div className="form-group">
                              <label>Hora Fin</label>
                              <input type="datetime-local" className="form-control" value={paradaForm.hora_fin} onChange={e => setParadaForm({ ...paradaForm, hora_fin: e.target.value })} />
                            </div>
                          </div>
                          <div className="form-group">
                            <label>Minutos Totales Detenido *</label>
                            <input type="number" className="form-control" value={paradaForm.minutos_parada} onChange={e => setParadaForm({ ...paradaForm, minutos_parada: parseInt(e.target.value, 10) || 0 })} required />
                          </div>
                          <div className="form-group">
                            <label>Descripción / Observación</label>
                            <textarea className="form-control" rows="3" value={paradaForm.descripcion} onChange={e => setParadaForm({ ...paradaForm, descripcion: e.target.value })} placeholder="Ej: Se atasca pinza de extracción, requiere reajuste técnico."></textarea>
                          </div>
                          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>{editingParadaId ? 'Guardar Parada' : 'Registrar Parada'}</button>
                            <button type="button" className="btn btn-secondary" onClick={resetParadaForm}>Cancelar</button>
                          </div>
                        </form>
                        </div>
                      </div>
                      )}
                    </div>
                  </>
                );
              })()
            } />

            {/* OPERACIÓN: APROBACIÓN DE MOLDERÍA (F-F221001) */}
            <Route path="/molderia" element={
              <MolderiaPage
                maquinas={maquinas} usuarios={usuarios}
                serverStatus={serverStatus} theme={theme} toggleTheme={toggleTheme}
                currentUser={currentUser}
              />
            } />

            {/* OPERACIÓN: ASISTENTE TÉCNICO VIRTUAL (CHATBOT IA) */}
            <Route path="/asistente" element={
              <ChatbotPage
                serverStatus={serverStatus}
                theme={theme}
                toggleTheme={toggleTheme}
                currentUser={currentUser}
                showNotification={showNotification}
              />
            } />
            <Route path="/chatbot" element={<Navigate to="/asistente" replace />} />

            {/* RUTAS DE ADMINISTRACIÓN: CRUD GENÉRICOS DE CONFIGURACIÓN */}
            <Route path="/usuarios" element={
              <ProtectedRoute currentUser={currentUser}>
                <GenericCRUD 
                  endpoint="usuarios" title="Usuarios" idField="id_usuario" 
                  fields={usuariosFields} displayColumns={usuariosCols} 
                  serverStatus={serverStatus} onMutation={loadInitData} 
                  theme={theme} toggleTheme={toggleTheme}
                  currentUser={currentUser}
                />
              </ProtectedRoute>
            } />

            <Route path="/turnos" element={
              <ProtectedRoute currentUser={currentUser}>
                <GenericCRUD
                  endpoint="turnos" title="Turnos" idField="id_turno"
                  fields={turnosFields} displayColumns={turnosCols}
                  serverStatus={serverStatus} onMutation={loadInitData}
                  theme={theme} toggleTheme={toggleTheme}
                  currentUser={currentUser}
                />
              </ProtectedRoute>
            } />

            <Route path="/grupos" element={
              <ProtectedRoute currentUser={currentUser}>
                <GenericCRUD
                  endpoint="grupos" title="Grupos" idField="id_grupo"
                  fields={gruposFields} displayColumns={gruposCols}
                  serverStatus={serverStatus} onMutation={loadInitData}
                  theme={theme} toggleTheme={toggleTheme}
                  currentUser={currentUser}
                />
              </ProtectedRoute>
            } />

            <Route path="/maquinas" element={
              <ProtectedRoute currentUser={currentUser}>
                <GenericCRUD 
                  endpoint="maquinas" title="Máquinas" idField="id_maquina" 
                  fields={maquinasFields} displayColumns={maquinasCols} 
                  serverStatus={serverStatus} onMutation={loadInitData} 
                  theme={theme} toggleTheme={toggleTheme}
                  currentUser={currentUser}
                />
              </ProtectedRoute>
            } />

            <Route path="/productos" element={
              <ProtectedRoute currentUser={currentUser}>
                <GenericCRUD 
                  endpoint="productos" title="Productos" idField="id_producto" 
                  fields={productosFields} displayColumns={productosCols} 
                  serverStatus={serverStatus} onMutation={loadInitData} 
                  theme={theme} toggleTheme={toggleTheme}
                  currentUser={currentUser}
                />
              </ProtectedRoute>
            } />

            <Route path="/defectos" element={
              <ProtectedRoute currentUser={currentUser}>
                <GenericCRUD 
                  endpoint="catalogo_defectos" title="Defectos" idField="id_defecto" 
                  fields={defectosFields} displayColumns={defectosCols} 
                  serverStatus={serverStatus} onMutation={loadInitData} 
                  theme={theme} toggleTheme={toggleTheme}
                  currentUser={currentUser}
                />
              </ProtectedRoute>
            } />

            <Route path="/inspectores" element={
              <ProtectedRoute currentUser={currentUser}>
                <GenericCRUD 
                  endpoint="inspectores" title="Inspector" idField="id_inspector" 
                  fields={inspectoresFields} displayColumns={inspectoresCols} 
                  serverStatus={serverStatus} onMutation={loadInitData} 
                  theme={theme} toggleTheme={toggleTheme}
                  currentUser={currentUser}
                />
              </ProtectedRoute>
            } />

            <Route path="/moldes" element={
              <ProtectedRoute currentUser={currentUser}>
                <GenericCRUD 
                  endpoint="moldes" title="Moldes" idField="id_molde" 
                  fields={moldesFields} displayColumns={moldesCols} 
                  serverStatus={serverStatus} onMutation={loadInitData} 
                  theme={theme} toggleTheme={toggleTheme}
                  currentUser={currentUser}
                />
              </ProtectedRoute>
            } />

            <Route path="/premoldes" element={
              <ProtectedRoute currentUser={currentUser}>
                <GenericCRUD 
                  endpoint="premoldes" title="Premoldes" idField="id_premolde" 
                  fields={premoldesFields} displayColumns={premoldesCols} 
                  serverStatus={serverStatus} onMutation={loadInitData} 
                  theme={theme} toggleTheme={toggleTheme}
                  currentUser={currentUser}
                />
              </ProtectedRoute>
            } />

            <Route path="/instalacion-moldes" element={
              <ProtectedRoute currentUser={currentUser}>
                <div>
                  <h3 className="section-title">Instalación de Moldes y Premoldes</h3>
                  <div className="card-custom" style={{ padding: '2rem', marginBottom: '2rem' }}>
                    <GenericCRUD 
                      endpoint="cambios_moldes" title="Cambios de Moldes" idField="id_cambio" 
                      fields={cambiosMoldesFields} displayColumns={cambiosMoldesCols}
                      serverStatus={serverStatus} onMutation={loadInitData} 
                      theme={theme} toggleTheme={toggleTheme} currentUser={currentUser}
                    />
                  </div>
                  <div className="card-custom" style={{ padding: '2rem' }}>
                    <GenericCRUD 
                      endpoint="cambios_premoldes" title="Cambios de Premoldes" idField="id_cambio" 
                      fields={cambiosPremoldesFields} displayColumns={cambiosPremoldesCols}
                      serverStatus={serverStatus} onMutation={loadInitData} 
                      theme={theme} toggleTheme={toggleTheme} currentUser={currentUser}
                    />
                  </div>
                </div>
              </ProtectedRoute>
            } />

            <Route path="/tipos-paradas" element={
              <ProtectedRoute currentUser={currentUser}>
                <GenericCRUD 
                  endpoint="tipos_paradas" title="Tipos de Paradas" idField="id_tipo_parada" 
                  fields={tiposParadasFields} displayColumns={tiposParadasCols} 
                  serverStatus={serverStatus} onMutation={loadInitData} 
                  theme={theme} toggleTheme={toggleTheme}
                  currentUser={currentUser}
                />
              </ProtectedRoute>
            } />

            {/* REDIRECCIONAMIENTO GLOBAL */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          
          {/* FOOTER */}
          <footer style={{ marginTop: '3rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            <p>Sistema Web de Gestión de Planta - Módulo de Zona Caliente.</p>
            <p style={{ marginTop: '0.25rem' }}>Venvidrio C.A. © 2026 - Control de Producción y Calidad de Envases.</p>
          </footer>
        </div>
      </div>
    </Router>
  );
}
