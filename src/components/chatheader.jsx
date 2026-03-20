import { MoreVertical, Phone, Video } from "lucide-react"

const NPCS_DO_GRUPO = ["Audrey", "Benito", "Salvatori"]

function ChatHeader({ conversa }) {
  if (!conversa) return null

  const nomeConversa = conversa.nome || "Conversa"
  const avatarUrl = conversa.avatarUrl || conversa.fotoUrl || ""
  const tipoConversa = conversa.tipoConversa || conversa.tipo || ""
  const ehGrupo = tipoConversa === "group" || tipoConversa === "grupo"

  const participantes = Array.isArray(conversa.participantes)
    ? conversa.participantes
    : []

  const nomesParticipantes = participantes
    .map((participante) => participante.nome || participante.username || "")
    .filter(Boolean)

  const nomesCompletosDoGrupo = [...nomesParticipantes, ...NPCS_DO_GRUPO]
    .filter(Boolean)
    .filter((nome, index, array) => {
      const nomeNormalizado = nome.trim().toLowerCase()
      return (
        array.findIndex(
          (item) => item.trim().toLowerCase() === nomeNormalizado
        ) === index
      )
    })
    .sort((a, b) => a.localeCompare(b, "pt-BR", { sensitivity: "base" }))

  const subtituloGrupo =
    nomesCompletosDoGrupo.length > 0
      ? nomesCompletosDoGrupo.join(", ")
      : conversa.status || "Grupo"

  const subtituloFinal = ehGrupo
    ? subtituloGrupo
    : conversa.status || "Online"

  return (
    <header className="chat-header">
      <div className="chat-header-left">
        <div className="chat-header-avatar-wrap">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={`Foto de perfil de ${nomeConversa}`}
              className="chat-header-avatar-image"
            />
          ) : (
            <div className="chat-header-avatar-fallback" title={nomeConversa}>
              {nomeConversa.charAt(0).toUpperCase()}
            </div>
          )}

          {!ehGrupo && <span className="chat-header-online-dot"></span>}
        </div>

        <div className="chat-header-info">
          <div className="chat-header-name" title={nomeConversa}>
            {nomeConversa}
          </div>

          <div className="chat-header-status" title={subtituloFinal}>
            {subtituloFinal}
          </div>
        </div>
      </div>

      <div className="chat-header-actions">
        <button type="button" className="chat-header-round-button">
          <Phone size={20} strokeWidth={2.4} />
        </button>

        <button type="button" className="chat-header-round-button">
          <Video size={20} strokeWidth={2.4} />
        </button>

        <button type="button" className="chat-header-icon-button">
          <MoreVertical size={22} strokeWidth={2.4} />
        </button>
      </div>
    </header>
  )
}

export default ChatHeader