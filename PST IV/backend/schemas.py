from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, date, time

# --- USUARIOS ---
class UsuarioBase(BaseModel):
    nombre: str = Field(..., max_length=100)
    apellido: str = Field(..., max_length=100)
    usuario: str = Field(..., max_length=50)
    cargo: Optional[str] = Field(None, max_length=100)
    rol: Optional[str] = Field(None, max_length=50)
    estado: str = Field("ACTIVO")

class UsuarioCreate(UsuarioBase):
    clave: str = Field(..., max_length=255)

class UsuarioUpdate(BaseModel):
    nombre: Optional[str] = None
    apellido: Optional[str] = None
    usuario: Optional[str] = None
    clave: Optional[str] = None
    cargo: Optional[str] = None
    rol: Optional[str] = None
    estado: Optional[str] = None

class Usuario(UsuarioBase):
    id_usuario: int
    fecha_registro: Optional[datetime] = None

    class Config:
        from_attributes = True


# --- TURNOS ---
class TurnoBase(BaseModel):
    codigo_turno: str = Field(..., max_length=20)
    hora_inicio: str = Field(..., description="Hora de inicio en formato HH:MM:SS")
    hora_fin: str = Field(..., description="Hora de fin en formato HH:MM:SS")
    descripcion: Optional[str] = Field(None, max_length=150)

class TurnoCreate(TurnoBase):
    pass

class TurnoUpdate(BaseModel):
    codigo_turno: Optional[str] = None
    hora_inicio: Optional[str] = None
    hora_fin: Optional[str] = None
    descripcion: Optional[str] = None

class Turno(TurnoBase):
    id_turno: int

    class Config:
        from_attributes = True


# --- GRUPOS ---
class GrupoBase(BaseModel):
    codigo_grupo: str = Field(..., max_length=20)
    descripcion: Optional[str] = Field(None, max_length=150)
    estado: str = Field("ACTIVO")

class GrupoCreate(GrupoBase):
    pass

class GrupoUpdate(BaseModel):
    codigo_grupo: Optional[str] = None
    descripcion: Optional[str] = None
    estado: Optional[str] = None

class Grupo(GrupoBase):
    id_grupo: int

    class Config:
        from_attributes = True


# --- MÁQUINAS ---
class MaquinaBase(BaseModel):
    codigo: str = Field(..., max_length=20)
    descripcion: Optional[str] = Field(None, max_length=150)
    cantidad_secciones: Optional[int] = None
    estado: str = Field("ACTIVA")

class MaquinaCreate(MaquinaBase):
    pass

class MaquinaUpdate(BaseModel):
    codigo: Optional[str] = None
    descripcion: Optional[str] = None
    cantidad_secciones: Optional[int] = None
    estado: Optional[str] = None

class Maquina(MaquinaBase):
    id_maquina: int

    class Config:
        from_attributes = True


# --- SECCIONES ---
class SeccionBase(BaseModel):
    id_maquina: int
    numero_seccion: int
    estado: str = Field("ACTIVA")

class SeccionCreate(SeccionBase):
    pass

class SeccionUpdate(BaseModel):
    id_maquina: Optional[int] = None
    numero_seccion: Optional[int] = None
    estado: Optional[str] = None

class Seccion(SeccionBase):
    id_seccion: int
    maquina_codigo: Optional[str] = None

    class Config:
        from_attributes = True


# --- PRODUCTOS ---
class ProductoBase(BaseModel):
    codigo_producto: str = Field(..., max_length=50)
    nombre_producto: str = Field(..., max_length=150)
    capacidad_ml: Optional[float] = None
    peso_teorico: Optional[float] = None
    cliente: Optional[str] = Field(None, max_length=150)
    estado: str = Field("ACTIVO")

class ProductoCreate(ProductoBase):
    pass

class ProductoUpdate(BaseModel):
    codigo_producto: Optional[str] = None
    nombre_producto: Optional[str] = None
    capacidad_ml: Optional[float] = None
    peso_teorico: Optional[float] = None
    cliente: Optional[str] = None
    estado: Optional[str] = None

class Producto(ProductoBase):
    id_producto: int

    class Config:
        from_attributes = True


# --- MOLDES ---
class MoldeBase(BaseModel):
    codigo_molde: str = Field(..., max_length=50)
    descripcion: Optional[str] = Field(None, max_length=150)
    fecha_instalacion: Optional[date] = None
    vida_util_esperada: Optional[float] = Field(500000.00)
    botellas_por_paleta: Optional[int] = Field(0, description="Cantidad de botellas que conforman una paleta para este molde")
    estado: str = Field("ACTIVO")

class MoldeCreate(MoldeBase):
    pass

class MoldeUpdate(BaseModel):
    codigo_molde: Optional[str] = None
    descripcion: Optional[str] = None
    fecha_instalacion: Optional[date] = None
    vida_util_esperada: Optional[float] = None
    botellas_por_paleta: Optional[int] = None
    estado: Optional[str] = None

class Molde(MoldeBase):
    id_molde: int
    produccion_estimada: Optional[float] = None
    vida_util_restante_estimada: Optional[float] = None

    class Config:
        from_attributes = True


# --- PREMOLDES ---
class PremoldeBase(BaseModel):
    codigo_premolde: str = Field(..., max_length=50)
    descripcion: Optional[str] = Field(None, max_length=150)
    fecha_instalacion: Optional[date] = None
    vida_util_esperada: Optional[float] = Field(500000.00)
    estado: str = Field("ACTIVO")

class PremoldeCreate(PremoldeBase):
    pass

class PremoldeUpdate(BaseModel):
    codigo_premolde: Optional[str] = None
    descripcion: Optional[str] = None
    fecha_instalacion: Optional[date] = None
    vida_util_esperada: Optional[float] = None
    estado: Optional[str] = None

class Premolde(PremoldeBase):
    id_premolde: int
    produccion_estimada: Optional[float] = None
    vida_util_restante_estimada: Optional[float] = None

    class Config:
        from_attributes = True


# --- CATÁLOGO DE DEFECTOS ---
class CatalogoDefectosBase(BaseModel):
    codigo_defecto: Optional[str] = Field(None, max_length=20)
    nombre: str = Field(..., max_length=150)
    categoria: str = Field(..., max_length=100)
    descripcion: Optional[str] = None
    criticidad: str = Field(..., description="CRITICO, MAYOR o MENOR")
    estado: str = Field("ACTIVO")

class CatalogoDefectosCreate(CatalogoDefectosBase):
    pass

class CatalogoDefectosUpdate(BaseModel):
    codigo_defecto: Optional[str] = None
    nombre: Optional[str] = None
    categoria: Optional[str] = None
    descripcion: Optional[str] = None
    criticidad: Optional[str] = None
    estado: Optional[str] = None

class CatalogoDefectos(CatalogoDefectosBase):
    id_defecto: int
    fecha_registro: Optional[datetime] = None

    class Config:
        from_attributes = True


# --- INSPECTORES ---
class InspectorBase(BaseModel):
    cedula: Optional[str] = Field(None, max_length=20)
    nombre: str = Field(..., max_length=100)
    apellido: str = Field(..., max_length=100)
    cargo: Optional[str] = Field(None, max_length=100)
    telefono: Optional[str] = Field(None, max_length=20)
    correo: Optional[str] = Field(None, max_length=100)
    estado: str = Field("ACTIVO")

class InspectorCreate(InspectorBase):
    pass

class InspectorUpdate(BaseModel):
    cedula: Optional[str] = None
    nombre: Optional[str] = None
    apellido: Optional[str] = None
    cargo: Optional[str] = None
    telefono: Optional[str] = None
    correo: Optional[str] = None
    estado: Optional[str] = None

class Inspector(InspectorBase):
    id_inspector: int
    fecha_registro: Optional[datetime] = None

    class Config:
        from_attributes = True


# --- TIPOS DE PARADAS ---
class TipoParadaBase(BaseModel):
    nombre: str = Field(..., max_length=100)
    descripcion: Optional[str] = None

class TipoParadaCreate(TipoParadaBase):
    pass

class TipoParadaUpdate(BaseModel):
    nombre: Optional[str] = None
    descripcion: Optional[str] = None

class TipoParada(TipoParadaBase):
    id_tipo_parada: int

    class Config:
        from_attributes = True


# --- PRODUCCIÓN ---
class ProduccionBase(BaseModel):
    fecha: date
    id_turno: int
    id_maquina: int
    id_producto: int
    id_molde: Optional[int] = None
    id_usuario: int
    id_grupo: Optional[int] = None
    paletas_producidas: Optional[float] = None
    gruesas_producidas: Optional[float] = None
    gruesas_empacadas: Optional[float] = None
    gruesas_retenidas: Optional[float] = None
    paletas_retenidas: Optional[float] = None
    nros_paletas_retenidas: Optional[str] = None
    observaciones: Optional[str] = None

class ProduccionCreate(ProduccionBase):
    pass

class ProduccionUpdate(BaseModel):
    fecha: Optional[date] = None
    id_turno: Optional[int] = None
    id_maquina: Optional[int] = None
    id_producto: Optional[int] = None
    id_molde: Optional[int] = None
    id_usuario: Optional[int] = None
    id_grupo: Optional[int] = None
    paletas_producidas: Optional[float] = None
    gruesas_producidas: Optional[float] = None
    gruesas_empacadas: Optional[float] = None
    gruesas_retenidas: Optional[float] = None
    paletas_retenidas: Optional[float] = None
    nros_paletas_retenidas: Optional[str] = None
    observaciones: Optional[str] = None

class Produccion(ProduccionBase):
    id_produccion: int
    # Campos adicionales para resolver nombres en lecturas
    turno_codigo: Optional[str] = None
    maquina_codigo: Optional[str] = None
    producto_nombre: Optional[str] = None
    molde_codigo: Optional[str] = None
    usuario_nombre: Optional[str] = None
    grupo_codigo: Optional[str] = None

    class Config:
        from_attributes = True


# --- INSPECCIONES ---
class InspeccionBase(BaseModel):
    fecha: date
    hora: str = Field(..., description="Hora de inspección en formato HH:MM:SS")
    id_turno: int
    id_inspector: int
    id_maquina: int
    id_seccion: int
    id_producto: int
    lote: Optional[str] = Field(None, max_length=50)
    temperatura_maquina: Optional[float] = None
    observaciones: Optional[str] = None

class InspeccionCreate(InspeccionBase):
    pass

class InspeccionUpdate(BaseModel):
    fecha: Optional[date] = None
    hora: Optional[str] = None
    id_turno: Optional[int] = None
    id_inspector: Optional[int] = None
    id_maquina: Optional[int] = None
    id_seccion: Optional[int] = None
    id_producto: Optional[int] = None
    lote: Optional[str] = None
    temperatura_maquina: Optional[float] = None
    observaciones: Optional[str] = None

class Inspeccion(InspeccionBase):
    id_inspeccion: int
    created_at: Optional[datetime] = None
    
    # Nombres adicionales
    turno_codigo: Optional[str] = None
    inspector_nombre: Optional[str] = None
    maquina_codigo: Optional[str] = None
    seccion_numero: Optional[int] = None
    producto_nombre: Optional[str] = None

    class Config:
        from_attributes = True


# --- DETALLE INSPECCIÓN (DEFECTOS ENCONTRADOS) ---
class DetalleInspeccionBase(BaseModel):
    id_inspeccion: int
    id_defecto: int
    cantidad_detectada: Optional[int] = 0
    porcentaje_defecto: Optional[float] = None
    gruesas_retenidas: Optional[float] = 0
    paletas_retenidas: Optional[float] = 0
    nros_paletas: Optional[str] = None
    observacion: Optional[str] = None

class DetalleInspeccionCreate(DetalleInspeccionBase):
    pass

class DetalleInspeccionUpdate(BaseModel):
    id_inspeccion: Optional[int] = None
    id_defecto: Optional[int] = None
    cantidad_detectada: Optional[int] = None
    porcentaje_defecto: Optional[float] = None
    gruesas_retenidas: Optional[float] = None
    paletas_retenidas: Optional[float] = None
    nros_paletas: Optional[str] = None
    observacion: Optional[str] = None

class DetalleInspeccion(DetalleInspeccionBase):
    id_detalle: int
    defecto_nombre: Optional[str] = None
    defecto_criticidad: Optional[str] = None

    class Config:
        from_attributes = True


# --- ACCIONES CORRECTIVAS ---
class AccionCorrectivaBase(BaseModel):
    fecha: date
    id_inspeccion: int
    problema_detectado: str
    accion_realizada: str
    responsable: Optional[str] = Field(None, max_length=150)
    fecha_cierre: Optional[date] = None
    estado: str = Field("ABIERTA")

class AccionCorrectivaCreate(AccionCorrectivaBase):
    pass

class AccionCorrectivaUpdate(BaseModel):
    fecha: Optional[date] = None
    id_inspeccion: Optional[int] = None
    problema_detectado: Optional[str] = None
    accion_realizada: Optional[str] = None
    responsable: Optional[str] = None
    fecha_cierre: Optional[date] = None
    estado: Optional[str] = None

class AccionCorrectiva(AccionCorrectivaBase):
    id_accion: int

    class Config:
        from_attributes = True


# --- CAMBIOS DE MOLDES ---
class CambioMoldeBase(BaseModel):
    fecha: date
    id_maquina: int
    id_seccion: int
    id_molde: int
    motivo: Optional[str] = Field(None, max_length=255)
    observacion: Optional[str] = None

class CambioMoldeCreate(CambioMoldeBase):
    pass

class CambioMoldeUpdate(BaseModel):
    fecha: Optional[date] = None
    id_maquina: Optional[int] = None
    id_seccion: Optional[int] = None
    id_molde: Optional[int] = None
    motivo: Optional[str] = None
    observacion: Optional[str] = None

class CambioMolde(CambioMoldeBase):
    id_cambio: int
    maquina_codigo: Optional[str] = None
    seccion_numero: Optional[int] = None
    molde_codigo: Optional[str] = None

    class Config:
        from_attributes = True


# --- CAMBIOS DE PREMOLDES ---
class CambioPremoldeBase(BaseModel):
    fecha: date
    id_maquina: int
    id_seccion: int
    id_premolde: int
    motivo: Optional[str] = Field(None, max_length=255)
    observacion: Optional[str] = None

class CambioPremoldeCreate(CambioPremoldeBase):
    pass

class CambioPremoldeUpdate(BaseModel):
    fecha: Optional[date] = None
    id_maquina: Optional[int] = None
    id_seccion: Optional[int] = None
    id_premolde: Optional[int] = None
    motivo: Optional[str] = None
    observacion: Optional[str] = None

class CambioPremolde(CambioPremoldeBase):
    id_cambio: int
    maquina_codigo: Optional[str] = None
    seccion_numero: Optional[int] = None
    premolde_codigo: Optional[str] = None

    class Config:
        from_attributes = True


# --- PARADAS ---
class ParadaBase(BaseModel):
    fecha: date
    id_turno: int
    id_maquina: int
    id_seccion: int
    id_tipo_parada: int
    hora_inicio: Optional[datetime] = None
    hora_fin: Optional[datetime] = None
    minutos_parada: Optional[int] = None
    descripcion: Optional[str] = None

class ParadaCreate(ParadaBase):
    pass

class ParadaUpdate(BaseModel):
    fecha: Optional[date] = None
    id_turno: Optional[int] = None
    id_maquina: Optional[int] = None
    id_seccion: Optional[int] = None
    id_tipo_parada: Optional[int] = None
    hora_inicio: Optional[datetime] = None
    hora_fin: Optional[datetime] = None
    minutos_parada: Optional[int] = None
    descripcion: Optional[str] = None

class Parada(ParadaBase):
    id_parada: int
    turno_codigo: Optional[str] = None
    maquina_codigo: Optional[str] = None
    seccion_numero: Optional[int] = None
    tipo_parada_nombre: Optional[str] = None

    class Config:
        from_attributes = True


# --- EQUIPOS DE MOLDERÍA ---
class EquipoMolderiaBase(BaseModel):
    codigo_molde: str = Field(..., max_length=50)
    serial: str = Field(..., max_length=50)
    tipo_equipo: str = Field(..., description="Molde, Premolde, Anillo, Piston, Corona, Baffle, Fondo, Embudo o Cabeza Soplo")
    proceso: Optional[str] = Field(None, max_length=100)
    acabado: Optional[str] = Field(None, max_length=100)
    vida_util_maxima_gruesas: float = Field(0)
    gruesas_acumuladas: Optional[float] = Field(0)
    estado: str = Field("Disponible")

class EquipoMolderiaCreate(EquipoMolderiaBase):
    pass

class EquipoMolderiaUpdate(BaseModel):
    codigo_molde: Optional[str] = None
    serial: Optional[str] = None
    tipo_equipo: Optional[str] = None
    proceso: Optional[str] = None
    acabado: Optional[str] = None
    vida_util_maxima_gruesas: Optional[float] = None
    gruesas_acumuladas: Optional[float] = None
    estado: Optional[str] = None
    plano_pdf: Optional[str] = None

class EquipoMolderia(EquipoMolderiaBase):
    id_equipo: int
    plano_pdf: Optional[str] = None
    fecha_registro: Optional[datetime] = None
    vida_util_remanente: Optional[float] = None

    class Config:
        from_attributes = True


# --- HISTORIAL DE VIDA ÚTIL (F-F221013) ---
class HistorialVidaUtilBase(BaseModel):
    equipo_id: int
    id_maquina: Optional[int] = None
    fecha_entrada: datetime
    fecha_salida: Optional[datetime] = None
    gruesas_fabricadas_ciclo: Optional[float] = 0
    condicion_salida: Optional[str] = Field(None, max_length=150)
    registrado_por_usuario_id: Optional[int] = None

class HistorialVidaUtilCreate(HistorialVidaUtilBase):
    pass

class HistorialVidaUtilUpdate(BaseModel):
    equipo_id: Optional[int] = None
    id_maquina: Optional[int] = None
    fecha_entrada: Optional[datetime] = None
    fecha_salida: Optional[datetime] = None
    gruesas_fabricadas_ciclo: Optional[float] = None
    condicion_salida: Optional[str] = None
    registrado_por_usuario_id: Optional[int] = None

class HistorialVidaUtil(HistorialVidaUtilBase):
    id_historial: int
    vida_util_remanente_calculada: Optional[float] = None
    equipo_codigo: Optional[str] = None
    equipo_serial: Optional[str] = None
    maquina_codigo: Optional[str] = None
    registrado_por_nombre: Optional[str] = None

    class Config:
        from_attributes = True


# --- APROBACIÓN DE CAMBIO DE TRABAJO (F-F221001) ---
class MedicionCPKBase(BaseModel):
    componente: str = Field(..., max_length=50)
    variable_nombre: str = Field(..., max_length=150)
    valor_cpk: Optional[str] = Field(None, max_length=50)

class MedicionCPK(MedicionCPKBase):
    id_medicion: Optional[int] = None

    class Config:
        from_attributes = True


class ChecklistConformidadBase(BaseModel):
    equipo_seccion: str = Field(..., max_length=100)
    variable_inspeccionada: str = Field(..., max_length=150)
    estado: str = Field("NA")

class ChecklistConformidad(ChecklistConformidadBase):
    id_checklist: Optional[int] = None

    class Config:
        from_attributes = True


class AprobacionCambioTrabajoBase(BaseModel):
    equipo_id: int
    fecha_inspeccion: datetime
    resultado_general: str = Field("Aprobado")
    observaciones: Optional[str] = None
    elaborado_por: Optional[int] = None
    revisado_por: Optional[int] = None
    aprobado_por: Optional[int] = None

class AprobacionCambioTrabajoCreate(AprobacionCambioTrabajoBase):
    mediciones: List[MedicionCPKBase] = []
    checklist: List[ChecklistConformidadBase] = []

class AprobacionCambioTrabajoUpdate(BaseModel):
    equipo_id: Optional[int] = None
    fecha_inspeccion: Optional[datetime] = None
    resultado_general: Optional[str] = None
    observaciones: Optional[str] = None
    elaborado_por: Optional[int] = None
    revisado_por: Optional[int] = None
    aprobado_por: Optional[int] = None
    mediciones: Optional[List[MedicionCPKBase]] = None
    checklist: Optional[List[ChecklistConformidadBase]] = None

class AprobacionCambioTrabajo(AprobacionCambioTrabajoBase):
    id_aprobacion: int
    equipo_codigo: Optional[str] = None
    equipo_serial: Optional[str] = None
    elaborado_por_nombre: Optional[str] = None
    revisado_por_nombre: Optional[str] = None
    aprobado_por_nombre: Optional[str] = None
    mediciones: List[MedicionCPK] = []
    checklist: List[ChecklistConformidad] = []

    class Config:
        from_attributes = True


# --- ESTADO GENERAL ---
class ServerStatus(BaseModel):
    status: str
    db_connected: bool
    version: str
    project_name: str
    timestamp: datetime


class LoginRequest(BaseModel):
    usuario: str = Field(..., min_length=2, max_length=50)
    clave: str = Field(..., min_length=2, max_length=255)


# --- DASHBOARD ESTADÍSTICO ---
class DefectoResumen(BaseModel):
    codigo_defecto: str
    nombre_defecto: str
    porcentaje_cur_hr: float
    porcentaje_last_hr: float
    porcentaje_cshift: float

class EstadoSeccion(BaseModel):
    numero_seccion: int
    estado: str  # 'ACTIVA', 'INACTIVA', 'MANTENIMIENTO'
    observacion: Optional[str] = None

class DashboardEstadisticasResponse(BaseModel):
    fecha: str
    eficiencia_formacion: float
    eficiencia_empaque: float
    perdidas_totales: float
    porcentaje_retenido: float
    gob_weight_promedio: float
    peso_teorico_target: float
    tonnes_day: float
    top_defectos: List[DefectoResumen]
    secciones_estado: List[EstadoSeccion]


# --- CHATBOT ---
class ChatQuery(BaseModel):
    question: str = Field(..., max_length=1000)

class ChatResponse(BaseModel):
    answer: str

class FichaFallaCreate(BaseModel):
    titulo: str = Field(..., min_length=3, max_length=150)
    descripcion: str = Field(..., min_length=10, max_length=3000)
    solucion: str = Field(..., min_length=10, max_length=3000)
    reportado_por: Optional[str] = Field(None, max_length=100)
