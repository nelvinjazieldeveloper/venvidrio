import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  MessageSquare,
  HelpCircle,
  PlusCircle,
  RefreshCw,
  FileText,
  CheckCircle2,
  AlertCircle,
  X,
  Search,
  Copy,
  Check,
  Trash2,
  User,
  Wrench,
  BookOpen
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/PHP';

// Preguntas sugeridas para operadores
const PREGUNTAS_SUGERIDAS = [
  {
    titulo: 'Grietas en el cuello',
    pregunta: '¿Cuáles son las causas y soluciones para las grietas en el cuello de las botellas?'
  },
  {
    titulo: 'Rebaba o costura abierta',
    pregunta: '¿Cómo corregir la rebaba o costura abierta en las botellas?'
  },
  {
    titulo: 'Distribución desigual (talón delgado)',
    pregunta: '¿Qué hacer cuando la botella presenta talón delgado o mala distribución de vidrio?'
  },
  {
    titulo: 'Fondo picado o deformado',
    pregunta: '¿Por qué se produce el fondo picado o deformado y cómo solucionarlo en la máquina IS?'
  }
];

export default function ChatbotPage({
  serverStatus,
  theme,
  toggleTheme,
  currentUser,
  showNotification
}) {
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'fichas'
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      text: '¡Hola! Soy el asistente virtual de Zona Caliente. Puedo orientarte sobre defectos en botellas de vidrio, ajustes en máquinas IS y experiencias operativas registradas en planta. ¿En qué puedo ayudarte hoy?',
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  // Fichas de fallas
  const [fichas, setFichas] = useState([]);
  const [loadingFichas, setLoadingFichas] = useState(false);
  const [fichasSearch, setFichasSearch] = useState('');

  // Modal registrar falla
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSavingFicha, setIsSavingFicha] = useState(false);
  const [fallaForm, setFallaForm] = useState({
    titulo: '',
    descripcion: '',
    solucion: '',
    reportado_por: currentUser ? `${currentUser.nombre || ''} ${currentUser.apellido || ''}`.trim() : ''
  });

  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll al recibir o enviar mensajes
  useEffect(() => {
    if (activeTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, activeTab]);

  // Cargar fichas de fallas
  const fetchFichas = async () => {
    setLoadingFichas(true);
    try {
      const resp = await fetch(`${API_BASE_URL}/api/fichas-fallas`);
      if (resp.ok) {
        const data = await resp.json();
        setFichas(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.warn('No se pudieron cargar las fichas:', err);
    } finally {
      setLoadingFichas(false);
    }
  };

  useEffect(() => {
    fetchFichas();
  }, []);

  // Actualizar reportado_por si cambia currentUser
  useEffect(() => {
    if (currentUser && !fallaForm.reportado_por) {
      setFallaForm(prev => ({
        ...prev,
        reportado_por: `${currentUser.nombre || ''} ${currentUser.apellido || ''}`.trim()
      }));
    }
  }, [currentUser]);

  // Enviar mensaje
  const handleSendMessage = async (textToSend) => {
    const query = (textToSend || inputText).trim();
    if (!query || isLoading) return;

    const userMessage = {
      id: String(Date.now()),
      text: query,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const resp = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: query })
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        throw new Error(errData.detail || errData.error || `Error ${resp.status}`);
      }

      const data = await resp.json();
      const botMessage = {
        id: String(Date.now() + 1),
        text: data.answer || 'No se recibió una respuesta clara del asistente.',
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const botMessage = {
        id: String(Date.now() + 1),
        text: `⚠️ No se pudo obtener respuesta del servidor de IA. Asegúrate de que el backend PHP y Ollama (con los modelos 'llama3.2' y 'nomic-embed-text') estén activos.\nDetalle: ${error.message}`,
        sender: 'bot',
        isError: true,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = () => {
    if (confirm('¿Deseas reiniciar la conversación?')) {
      setMessages([
        {
          id: 'welcome',
          text: 'Conversación reiniciada. ¿En qué problema o ajuste técnico puedo orientarte?',
          sender: 'bot',
          timestamp: new Date()
        }
      ]);
    }
  };

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Guardar ficha de falla
  const handleSaveFicha = async (e) => {
    e.preventDefault();
    if (!fallaForm.titulo.trim() || !fallaForm.descripcion.trim() || !fallaForm.solucion.trim()) {
      alert('Por favor completa el nombre de la falla, la descripción y la solución.');
      return;
    }

    setIsSavingFicha(true);
    try {
      const resp = await fetch(`${API_BASE_URL}/api/fichas-fallas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          titulo: fallaForm.titulo.trim(),
          descripcion: fallaForm.descripcion.trim(),
          solucion: fallaForm.solucion.trim(),
          reportado_por: fallaForm.reportado_por.trim() || null
        })
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.detail || data.error || 'Error al guardar');
      }

      if (showNotification) {
        showNotification('Ficha de falla registrada correctamente. La IA ya puede consultarla.');
      } else {
        alert('Ficha guardada con éxito.');
      }

      setIsModalOpen(false);
      setFallaForm({
        titulo: '',
        descripcion: '',
        solucion: '',
        reportado_por: currentUser ? `${currentUser.nombre || ''} ${currentUser.apellido || ''}`.trim() : ''
      });
      fetchFichas();
    } catch (err) {
      alert(`No se pudo guardar la ficha: ${err.message}`);
    } finally {
      setIsSavingFicha(false);
    }
  };

  // Filtrar fichas
  const filteredFichas = fichas.filter(f => {
    if (!fichasSearch) return true;
    const term = fichasSearch.toLowerCase();
    return (
      (f.titulo && f.titulo.toLowerCase().includes(term)) ||
      (f.descripcion && f.descripcion.toLowerCase().includes(term)) ||
      (f.solucion && f.solucion.toLowerCase().includes(term)) ||
      (f.reportado_por && f.reportado_por.toLowerCase().includes(term))
    );
  });

  return (
    <div className="app-container" style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '3rem' }}>
      {/* HEADER DE LA PÁGINA */}
      <header
        className="page-header-custom"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          borderBottom: '1px solid var(--border)',
          paddingBottom: '1.25rem'
        }}
      >
        <div>
          <h1
            style={{
              fontSize: '1.75rem',
              fontWeight: 700,
              background: 'var(--accent-gradient)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem'
            }}
          >
            <Bot size={28} style={{ color: 'var(--accent-primary)' }} />
            Asistente Virtual Zona Caliente
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Consultas técnicas con IA basadas en el manual de máquinas IS y experiencias operativas de planta.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn btn-primary"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.6rem 1.1rem',
              fontSize: '0.9rem'
            }}
          >
            <PlusCircle size={18} />
            <span>Compartir Falla</span>
          </button>
        </div>
      </header>

      {/* TABS DE NAVEGACIÓN INTERNA */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.25rem',
          borderBottom: '1px solid var(--border)',
          paddingBottom: '0.5rem'
        }}
      >
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            onClick={() => setActiveTab('chat')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.6rem 1.25rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: activeTab === 'chat' ? 'var(--accent-primary)' : 'transparent',
              color: activeTab === 'chat' ? '#000' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: 'pointer',
              transition: 'var(--transition-smooth)'
            }}
          >
            <MessageSquare size={16} />
            <span>Chat Asistente</span>
          </button>

          <button
            onClick={() => setActiveTab('fichas')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.6rem 1.25rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: activeTab === 'fichas' ? 'var(--accent-primary)' : 'transparent',
              color: activeTab === 'fichas' ? '#000' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: 'pointer',
              transition: 'var(--transition-smooth)'
            }}
          >
            <BookOpen size={16} />
            <span>Base de Conocimiento ({fichas.length})</span>
          </button>
        </div>

        {activeTab === 'chat' && (
          <button
            onClick={handleClearChat}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: 'transparent',
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
              padding: '0.4rem 0.8rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.8rem',
              cursor: 'pointer'
            }}
            title="Reiniciar chat"
          >
            <Trash2 size={14} />
            <span>Limpiar chat</span>
          </button>
        )}
      </div>

      {/* CONTENIDO DE LA PESTAÑA: CHAT */}
      {activeTab === 'chat' && (
        <div
          className="panel-card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            height: 'calc(100vh - 280px)',
            minHeight: '560px',
            padding: 0,
            overflow: 'hidden',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            background: 'var(--bg-secondary)'
          }}
        >
          {/* BANNER INFORMATIVO */}
          <div
            style={{
              padding: '0.75rem 1.25rem',
              background: 'rgba(0, 242, 254, 0.05)',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.82rem',
              color: 'var(--text-secondary)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Sparkles size={15} style={{ color: 'var(--accent-primary)' }} />
              <span>
                Conectado con <strong>Manual Técnico Venvidrio</strong> y experiencias de <strong>Zona Caliente</strong>.
              </span>
            </div>
            <span style={{ fontSize: '0.75rem', opacity: 0.7 }}>
              IA Local (Ollama: Llama 3.2 + RAG)
            </span>
          </div>

          {/* ÁREA DE MENSAJES */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem'
            }}
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    flexDirection: isUser ? 'row-reverse' : 'row',
                    alignItems: 'flex-start',
                    gap: '0.75rem',
                    maxWidth: '85%',
                    alignSelf: isUser ? 'flex-end' : 'flex-start'
                  }}
                >
                  {/* AVATAR */}
                  <div
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      background: isUser ? 'var(--accent-gradient)' : 'rgba(255, 255, 255, 0.08)',
                      border: '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      color: isUser ? '#000' : 'var(--accent-primary)'
                    }}
                  >
                    {isUser ? <User size={16} /> : <Bot size={18} />}
                  </div>

                  {/* BURBUJA */}
                  <div
                    style={{
                      background: isUser
                        ? 'linear-gradient(135deg, rgba(0, 242, 254, 0.2) 0%, rgba(79, 172, 254, 0.2) 100%)'
                        : msg.isError
                        ? 'rgba(239, 68, 68, 0.15)'
                        : 'rgba(255, 255, 255, 0.04)',
                      border: msg.isError
                        ? '1px solid rgba(239, 68, 68, 0.4)'
                        : isUser
                        ? '1px solid rgba(0, 242, 254, 0.3)'
                        : '1px solid var(--border)',
                      borderRadius: isUser ? '14px 4px 14px 14px' : '4px 14px 14px 14px',
                      padding: '0.85rem 1.1rem',
                      color: 'var(--text-primary)',
                      fontSize: '0.92rem',
                      lineHeight: '1.55',
                      position: 'relative',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.15)'
                    }}
                  >
                    <div>{msg.text}</div>

                    {/* BOTÓN COPIAR EN RESPUESTAS DEL BOT */}
                    {!isUser && !msg.isError && (
                      <div
                        style={{
                          marginTop: '0.6rem',
                          paddingTop: '0.4rem',
                          borderTop: '1px solid rgba(255,255,255,0.06)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '0.72rem',
                          color: 'var(--text-muted)'
                        }}
                      >
                        <span>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <button
                          onClick={() => copyToClipboard(msg.text, msg.id)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: copiedId === msg.id ? 'var(--success)' : 'var(--text-secondary)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            fontSize: '0.75rem'
                          }}
                          title="Copiar respuesta"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check size={13} /> Copiado
                            </>
                          ) : (
                            <>
                              <Copy size={13} /> Copiar
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* INDICADOR DE CARGA */}
            {isLoading && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  alignSelf: 'flex-start',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  padding: '0.75rem 1.25rem',
                  color: 'var(--text-secondary)',
                  fontSize: '0.88rem'
                }}
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    background: 'rgba(0, 242, 254, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--accent-primary)'
                  }}
                >
                  <RefreshCw size={15} className="spinner" style={{ animation: 'spin 1.2s linear infinite' }} />
                </div>
                <span>El asistente está analizando el manual y las fichas de fallas...</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* PREGUNTAS SUGERIDAS (SOLO SI HAY POCOS MENSAJES) */}
          {messages.length <= 2 && !isLoading && (
            <div
              style={{
                padding: '0.5rem 1.25rem 0.75rem',
                borderTop: '1px solid var(--border)',
                background: 'rgba(0, 0, 0, 0.15)'
              }}
            >
              <div
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-secondary)',
                  marginBottom: '0.4rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem'
                }}
              >
                <HelpCircle size={13} />
                <span>Consultas frecuentes sobre defectos y máquinas IS:</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                {PREGUNTAS_SUGERIDAS.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(item.pregunta)}
                    style={{
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid var(--border)',
                      borderRadius: '16px',
                      padding: '0.3rem 0.75rem',
                      fontSize: '0.78rem',
                      color: 'var(--accent-primary)',
                      cursor: 'pointer',
                      transition: 'var(--transition-smooth)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(0, 242, 254, 0.1)';
                      e.currentTarget.style.borderColor = 'var(--accent-primary)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                      e.currentTarget.style.borderColor = 'var(--border)';
                    }}
                  >
                    {item.titulo}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* INPUT BAR */}
          <div
            style={{
              padding: '1rem 1.25rem',
              borderTop: '1px solid var(--border)',
              background: 'var(--bg-secondary)',
              display: 'flex',
              gap: '0.75rem',
              alignItems: 'flex-end'
            }}
          >
            <textarea
              ref={inputRef}
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe el defecto, máquina, sección o consulta técnica (Presiona Enter para enviar)..."
              maxLength={1000}
              style={{
                flex: 1,
                background: 'rgba(0, 0, 0, 0.25)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                padding: '0.75rem 1rem',
                color: 'var(--text-primary)',
                fontSize: '0.92rem',
                resize: 'none',
                fontFamily: 'inherit',
                outline: 'none',
                lineHeight: '1.4'
              }}
              onFocus={(e) => (e.target.style.borderColor = 'var(--accent-primary)')}
              onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
            />

            <button
              onClick={() => handleSendMessage()}
              disabled={!inputText.trim() || isLoading}
              className="btn btn-primary"
              style={{
                minHeight: '50px',
                padding: '0 1.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                opacity: !inputText.trim() || isLoading ? 0.5 : 1,
                cursor: !inputText.trim() || isLoading ? 'not-allowed' : 'pointer'
              }}
              title="Enviar consulta"
            >
              <Send size={18} />
              <span style={{ fontWeight: 600 }}>Enviar</span>
            </button>
          </div>
        </div>
      )}

      {/* CONTENIDO DE LA PESTAÑA: BASE DE CONOCIMIENTO (FICHAS) */}
      {activeTab === 'fichas' && (
        <div>
          {/* BUSCADOR Y ACCIONES */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: '1.25rem'
            }}
          >
            <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)'
                }}
              />
              <input
                type="text"
                placeholder="Buscar por defecto, causa o solución..."
                value={fichasSearch}
                onChange={(e) => setFichasSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.6rem 0.8rem 0.6rem 2.2rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border)',
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  fontSize: '0.88rem'
                }}
              />
            </div>

            <button
              onClick={fetchFichas}
              className="btn"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                border: '1px solid var(--border)',
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                padding: '0.6rem 1rem',
                fontSize: '0.88rem'
              }}
              title="Refrescar listado"
            >
              <RefreshCw size={15} className={loadingFichas ? 'spinner' : ''} />
              <span>Actualizar</span>
            </button>
          </div>

          {/* LISTA DE FICHAS */}
          {loadingFichas ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
              <RefreshCw size={24} className="spinner" style={{ margin: '0 auto 0.75rem', display: 'block' }} />
              Cargando base de experiencias...
            </div>
          ) : filteredFichas.length === 0 ? (
            <div
              className="panel-card"
              style={{
                textAlign: 'center',
                padding: '3rem 2rem',
                color: 'var(--text-secondary)',
                border: '1px dashed var(--border)'
              }}
            >
              <FileText size={40} style={{ margin: '0 auto 0.75rem', opacity: 0.4 }} />
              <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.4rem' }}>
                {fichasSearch ? 'No se encontraron fallas con ese término' : 'Aún no hay fichas de fallas registradas'}
              </h3>
              <p style={{ fontSize: '0.88rem', maxWidth: '450px', margin: '0 auto 1.25rem' }}>
                Los operadores y supervisores pueden registrar fallas resueltas para que la inteligencia artificial
                aprenda de sus soluciones.
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="btn btn-primary"
                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <PlusCircle size={16} />
                <span>Registrar la primera falla</span>
              </button>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
                gap: '1.25rem'
              }}
            >
              {filteredFichas.map((ficha) => (
                <div
                  key={ficha.id_ficha}
                  className="panel-card"
                  style={{
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    padding: '1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: 'var(--glass-shadow)'
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        marginBottom: '0.75rem'
                      }}
                    >
                      <h3
                        style={{
                          fontSize: '1.05rem',
                          fontWeight: 700,
                          color: 'var(--text-primary)',
                          lineHeight: '1.3'
                        }}
                      >
                        {ficha.titulo}
                      </h3>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          background: 'rgba(0, 242, 254, 0.1)',
                          color: 'var(--accent-primary)',
                          border: '1px solid rgba(0, 242, 254, 0.2)',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '10px',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        Ficha #{ficha.id_ficha}
                      </span>
                    </div>

                    <div style={{ marginBottom: '0.85rem' }}>
                      <div
                        style={{
                          fontSize: '0.75rem',
                          textTransform: 'uppercase',
                          fontWeight: 600,
                          color: 'var(--text-muted)',
                          marginBottom: '0.2rem'
                        }}
                      >
                        Síntoma / Observación:
                      </div>
                      <p
                        style={{
                          fontSize: '0.88rem',
                          color: 'var(--text-secondary)',
                          lineHeight: '1.45',
                          whiteSpace: 'pre-line'
                        }}
                      >
                        {ficha.descripcion}
                      </p>
                    </div>

                    <div
                      style={{
                        padding: '0.75rem',
                        background: 'rgba(16, 185, 129, 0.08)',
                        border: '1px solid rgba(16, 185, 129, 0.2)',
                        borderRadius: 'var(--radius-sm)',
                        marginBottom: '0.85rem'
                      }}
                    >
                      <div
                        style={{
                          fontSize: '0.75rem',
                          textTransform: 'uppercase',
                          fontWeight: 700,
                          color: 'var(--success)',
                          marginBottom: '0.2rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.3rem'
                        }}
                      >
                        <Wrench size={13} /> Solución aplicada:
                      </div>
                      <p
                        style={{
                          fontSize: '0.86rem',
                          color: 'var(--text-primary)',
                          lineHeight: '1.45',
                          whiteSpace: 'pre-line'
                        }}
                      >
                        {ficha.solucion}
                      </p>
                    </div>
                  </div>

                  <div
                    style={{
                      borderTop: '1px solid var(--border)',
                      paddingTop: '0.75rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      fontSize: '0.75rem',
                      color: 'var(--text-muted)'
                    }}
                  >
                    <span>
                      {ficha.reportado_por ? `Por: ${ficha.reportado_por}` : 'Anónimo'} •{' '}
                      {ficha.fecha_registro
                        ? new Date(ficha.fecha_registro).toLocaleDateString()
                        : 'Reciente'}
                    </span>

                    <button
                      onClick={() => {
                        setActiveTab('chat');
                        handleSendMessage(
                          `¿Cómo aplico la solución reportada para: "${ficha.titulo}"? Descripción: ${ficha.descripcion}`
                        );
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--accent-primary)',
                        cursor: 'pointer',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.25rem'
                      }}
                    >
                      <span>Consultar en Chat</span> →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL PARA REGISTRAR NUEVA FICHA DE FALLA */}
      {isModalOpen && (
        <div
          className="modal-overlay"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem'
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
        >
          <div
            className="modal-content"
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              width: '100%',
              maxWidth: '560px',
              padding: '1.75rem',
              boxShadow: 'var(--glass-shadow)',
              position: 'relative'
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '1.25rem'
              }}
            >
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Compartir Falla y Solución
                </h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                  Tu experiencia quedará almacenada en la base de conocimiento y la IA podrá recomendarla en futuras consultas.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  padding: '0.3rem'
                }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveFicha} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    marginBottom: '0.4rem',
                    color: 'var(--text-primary)'
                  }}
                >
                  Nombre / Título de la falla *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej: Rotura de cuello en sección 4"
                  maxLength={150}
                  value={fallaForm.titulo}
                  onChange={(e) => setFallaForm({ ...fallaForm, titulo: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    fontSize: '0.9rem'
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    marginBottom: '0.4rem',
                    color: 'var(--text-primary)'
                  }}
                >
                  ¿Qué observaron en la botella o máquina? *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe el defecto, en qué condiciones apareció y qué señales presentó."
                  maxLength={3000}
                  value={fallaForm.descripcion}
                  onChange={(e) => setFallaForm({ ...fallaForm, descripcion: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    fontSize: '0.9rem',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    marginBottom: '0.4rem',
                    color: 'var(--text-primary)'
                  }}
                >
                  Solución aplicada *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Explica qué ajuste, cambio de pieza o acción corrigió el problema."
                  maxLength={3000}
                  value={fallaForm.solucion}
                  onChange={(e) => setFallaForm({ ...fallaForm, solucion: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    fontSize: '0.9rem',
                    resize: 'vertical',
                    fontFamily: 'inherit'
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    marginBottom: '0.4rem',
                    color: 'var(--text-primary)'
                  }}
                >
                  Reportado por (opcional)
                </label>
                <input
                  type="text"
                  placeholder="Nombre y cargo del trabajador"
                  maxLength={100}
                  value={fallaForm.reportado_por}
                  onChange={(e) => setFallaForm({ ...fallaForm, reportado_por: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    fontSize: '0.9rem'
                  }}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.75rem',
                  marginTop: '0.5rem'
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn"
                  style={{
                    border: '1px solid var(--border)',
                    background: 'transparent',
                    color: 'var(--text-secondary)',
                    padding: '0.65rem 1.25rem'
                  }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSavingFicha}
                  className="btn btn-primary"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.65rem 1.4rem'
                  }}
                >
                  {isSavingFicha ? (
                    <>
                      <RefreshCw size={16} className="spinner" />
                      <span>Guardando...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      <span>Guardar Experiencia</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
