import { useEffect, useMemo, useRef, useState } from "react"
import {
  Archive,
  Bell,
  CircleDashed,
  MessageCircleMore,
  PenSquare,
  Phone,
  Plus,
  Settings,
  UserRound,
} from "lucide-react"

function Sidebar({
  conversas,
  conversaAtivaId,
  aoSelecionarConversa,
  perfilAtual,
  aoSalvarPerfil,
  salvandoPerfil = false,
}) {
  const [busca, setBusca] = useState("")
  const [modalPerfilAberto, setModalPerfilAberto] = useState(false)
  const [bioEditavel, setBioEditavel] = useState("")
  const [previewAvatar, setPreviewAvatar] = useState("")
  const [arquivoAvatar, setArquivoAvatar] = useState(null)

  const inputAvatarRef = useRef(null)

  const conversasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase()

    if (!termo) return conversas

    return conversas.filter((conversa) =>
      (conversa.nome || "").toLowerCase().includes(termo)
    )
  }, [busca, conversas])

  useEffect(() => {
    if (!modalPerfilAberto) return

    setBioEditavel(perfilAtual?.bio || "")
    setPreviewAvatar(perfilAtual?.avatar_url || "")
    setArquivoAvatar(null)
  }, [modalPerfilAberto, perfilAtual])

  function obterSubtitulo(conversa) {
    const participantes = Array.isArray(conversa.participantes)
      ? conversa.participantes
      : []

    const ehGrupo =
      conversa.tipoConversa === "group" || conversa.tipoConversa === "grupo"

    if (conversa.ultimaMensagem) {
      return conversa.ultimaMensagem
    }

    if (ehGrupo && participantes.length > 0) {
      return `${participantes.length} participante${
        participantes.length > 1 ? "s" : ""
      }`
    }

    return "Sem mensagens ainda"
  }

  function abrirModalPerfil() {
    setModalPerfilAberto(true)
  }

  function fecharModalPerfil() {
    if (previewAvatar && previewAvatar.startsWith("blob:")) {
      URL.revokeObjectURL(previewAvatar)
    }

    setModalPerfilAberto(false)
    setArquivoAvatar(null)
  }

  function abrirSeletorAvatar() {
    inputAvatarRef.current?.click()
  }

  function handleTrocaAvatar(e) {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return

    if (previewAvatar && previewAvatar.startsWith("blob:")) {
      URL.revokeObjectURL(previewAvatar)
    }

    const objectUrl = URL.createObjectURL(arquivo)
    setArquivoAvatar(arquivo)
    setPreviewAvatar(objectUrl)
    e.target.value = ""
  }

  async function handleSalvarPerfil() {
    const resultado = await aoSalvarPerfil?.({
      bio: bioEditavel,
      arquivoAvatar,
    })

    if (resultado?.sucesso) {
      fecharModalPerfil()
    }
  }

  function renderizarAvatarConversa(conversa) {
    const avatarUrl = conversa.avatarUrl || conversa.fotoUrl || ""

    if (avatarUrl) {
      return (
        <img
          src={avatarUrl}
          alt={`Foto de perfil de ${conversa.nome}`}
          className="sidebar-conversation-avatar-image"
        />
      )
    }

    return (
      <div className="sidebar-conversation-avatar-fallback">
        {(conversa.nome || "C").charAt(0).toUpperCase()}
      </div>
    )
  }

  function renderizarAvatarPerfil() {
    const avatarUrl = perfilAtual?.avatar_url || ""

    if (avatarUrl) {
      return (
        <img
          src={avatarUrl}
          alt={`Foto de perfil de ${perfilAtual?.display_name || "Usuário"}`}
          className="sidebar-profile-avatar-image"
        />
      )
    }

    return (
      <div className="sidebar-profile-avatar-fallback">
        {(perfilAtual?.display_name || perfilAtual?.username || "U")
          .charAt(0)
          .toUpperCase()}
      </div>
    )
  }

  function renderizarAvatarPreviewPerfil() {
    if (previewAvatar) {
      return (
        <img
          src={previewAvatar}
          alt="Preview do avatar"
          className="profile-modal-avatar-image"
        />
      )
    }

    return (
      <div className="profile-modal-avatar-fallback">
        {(perfilAtual?.display_name || perfilAtual?.username || "U")
          .charAt(0)
          .toUpperCase()}
      </div>
    )
  }

  return (
    <>
      <aside className="sidebar-shell">
        <div className="sidebar-mini-rail">
          <div className="sidebar-mac-dots">
            <span className="mac-dot mac-dot-red"></span>
            <span className="mac-dot mac-dot-yellow"></span>
            <span className="mac-dot mac-dot-green"></span>
          </div>

          <div className="sidebar-mini-top">
            <button type="button" className="mini-rail-icon-button mini-rail-icon-button-active">
              <MessageCircleMore size={22} strokeWidth={2.2} />
            </button>

            <button type="button" className="mini-rail-icon-button">
              <CircleDashed size={22} strokeWidth={2.2} />
              <span className="mini-rail-green-dot"></span>
            </button>

            <button type="button" className="mini-rail-icon-button">
              <Phone size={22} strokeWidth={2.2} />
            </button>

            <button type="button" className="mini-rail-icon-button">
              <Settings size={22} strokeWidth={2.2} />
            </button>
          </div>

          <div className="sidebar-mini-bottom">
            <button type="button" className="mini-rail-icon-button mini-rail-bell-button">
              <Bell size={20} strokeWidth={2.2} />
              <span className="mini-rail-badge">1</span>
            </button>

            <button
              type="button"
              className="mini-rail-profile-button"
              onClick={abrirModalPerfil}
            >
              {renderizarAvatarPerfil()}
            </button>
          </div>
        </div>

        <div className="sidebar-main-panel">
          <div className="sidebar-main-header">
            <div className="sidebar-main-title">Conversas</div>

            <div className="sidebar-main-actions">
              <button type="button" className="sidebar-round-action">
                <Plus size={20} strokeWidth={2.4} />
              </button>

              <button type="button" className="sidebar-ghost-action">
                <PenSquare size={20} strokeWidth={2.2} />
              </button>
            </div>
          </div>

          <div className="sidebar-search-row">
            <input
              type="text"
              placeholder="Encontrar amigos"
              className="sidebar-search-input"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          <div className="sidebar-archive-row">
            <Archive size={18} strokeWidth={2.2} />
            <span>Arquivados</span>
          </div>

          <div className="sidebar-conversation-list">
            {conversasFiltradas.length === 0 ? (
              <div className="sidebar-empty-state">
                <div className="sidebar-empty-title">Nenhuma conversa</div>
                <div className="sidebar-empty-text">
                  Este usuário ainda não participa de nenhuma conversa.
                </div>
              </div>
            ) : (
              conversasFiltradas.map((conversa) => {
                const ativa = conversa.id === conversaAtivaId

                return (
                  <div
                    key={conversa.id}
                    onClick={() => aoSelecionarConversa(conversa.id)}
                    className={`sidebar-conversation-card ${
                      ativa ? "sidebar-conversation-card-active" : ""
                    }`}
                  >
                    <div className="sidebar-conversation-avatar">
                      {renderizarAvatarConversa(conversa)}
                    </div>

                    <div className="sidebar-conversation-content">
                      <div className="sidebar-conversation-topline">
                        <span className="sidebar-conversation-name">
                          {conversa.nome}
                        </span>

                        <span className="sidebar-conversation-time">
                          {conversa.horario || ""}
                        </span>
                      </div>

                      <div className="sidebar-conversation-bottomline">
                        <span className="sidebar-conversation-message">
                          {obterSubtitulo(conversa)}
                        </span>

                        {ativa && <span className="sidebar-conversation-badge">1</span>}
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          <div className="sidebar-settings-row">
            <Settings size={20} strokeWidth={2.2} />
            <span>Configurações</span>
          </div>
        </div>
      </aside>

      {modalPerfilAberto && (
        <div className="profile-modal-overlay" onClick={fecharModalPerfil}>
          <div
            className="profile-modal-container"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="profile-modal-header">
              <div className="profile-modal-title">Seu perfil</div>

              <button
                type="button"
                onClick={fecharModalPerfil}
                className="profile-modal-close"
              >
                Fechar
              </button>
            </div>

            <div className="profile-modal-body">
              <div className="profile-modal-avatar-area">
                <div className="profile-modal-avatar">
                  {renderizarAvatarPreviewPerfil()}
                </div>

                <button
                  type="button"
                  onClick={abrirSeletorAvatar}
                  className="profile-modal-avatar-button"
                >
                  Trocar foto
                </button>

                <input
                  ref={inputAvatarRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleTrocaAvatar}
                />
              </div>

              <div className="profile-modal-field">
                <label className="profile-modal-label">Nome</label>
                <div className="profile-modal-static-value">
                  {perfilAtual?.display_name ||
                    perfilAtual?.username ||
                    "Usuário"}
                </div>
              </div>

              <div className="profile-modal-field">
                <label className="profile-modal-label">Bio</label>
                <textarea
                  value={bioEditavel}
                  onChange={(e) => setBioEditavel(e.target.value)}
                  className="profile-modal-textarea"
                  placeholder="Escreva algo sobre você..."
                  maxLength={160}
                />
              </div>
            </div>

            <div className="profile-modal-footer">
              <button
                type="button"
                onClick={handleSalvarPerfil}
                className="profile-modal-save-button"
                disabled={salvandoPerfil}
              >
                {salvandoPerfil ? "Salvando..." : "Salvar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Sidebar