import { useEffect, useMemo, useState } from "react"
import AudioPlayerCustom from "./audioPlayerCustom"

function MessageBubble({ mensagem, aoApagarMensagem }) {
  const enviada = mensagem.tipo === "enviada"

  const [hover, setHover] = useState(false)
  const [imagemAberta, setImagemAberta] = useState(false)
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false)

  const [zoom, setZoom] = useState(1)
  const [posicao, setPosicao] = useState({ x: 0, y: 0 })
  const [arrastando, setArrastando] = useState(false)
  const [inicio, setInicio] = useState({ x: 0, y: 0 })

  const nomeAutor = mensagem.autor || "Usuário"
  const avatarUrl = mensagem.avatarUrl || mensagem.autorAvatarUrl || ""
  const mostrarIdentidade = !enviada && !mensagem.foiDeletada

  const iniciaisAutor = useMemo(() => {
    if (!nomeAutor) return "?"
    return nomeAutor
      .trim()
      .split(" ")
      .slice(0, 2)
      .map((parte) => parte[0]?.toUpperCase())
      .join("")
  }, [nomeAutor])

  function abrirImagem() {
    if (mensagem.foiDeletada) return
    setImagemAberta(true)
    setZoom(1)
    setPosicao({ x: 0, y: 0 })
  }

  function fecharImagem() {
    setImagemAberta(false)
    setArrastando(false)
  }

  function fecharComBotaoDireito(e) {
    e.preventDefault()
    fecharImagem()
  }

  function zoomScroll(e) {
    const velocidade = 0.001
    const novoZoom = zoom - e.deltaY * velocidade

    if (novoZoom < 1) {
      setZoom(1)
      return
    }

    if (novoZoom > 5) {
      setZoom(5)
      return
    }

    setZoom(novoZoom)
  }

  function aumentarZoom() {
    setZoom((z) => Math.min(z + 0.2, 5))
  }

  function diminuirZoom() {
    setZoom((z) => Math.max(z - 0.2, 1))
  }

  function resetarZoom() {
    setZoom(1)
    setPosicao({ x: 0, y: 0 })
  }

  function iniciarArrasto(e) {
    if (e.button !== 0) return

    setArrastando(true)
    setInicio({
      x: e.clientX - posicao.x,
      y: e.clientY - posicao.y,
    })
  }

  function mover(e) {
    if (!arrastando) return

    setPosicao({
      x: e.clientX - inicio.x,
      y: e.clientY - inicio.y,
    })
  }

  function pararArrasto() {
    setArrastando(false)
  }

  function handleApagar() {
    setConfirmandoExclusao(true)
  }

  function confirmarExclusao() {
    aoApagarMensagem?.(mensagem.id)
    setConfirmandoExclusao(false)
  }

  function cancelarExclusao() {
    setConfirmandoExclusao(false)
  }

  useEffect(() => {
    function fecharComEsc(e) {
      if (e.key === "Escape") {
        fecharImagem()
        setConfirmandoExclusao(false)
      }
    }

    if (imagemAberta || confirmandoExclusao) {
      window.addEventListener("keydown", fecharComEsc)
      document.body.style.overflow = "hidden"
    }

    return () => {
      window.removeEventListener("keydown", fecharComEsc)
      document.body.style.overflow = "auto"
    }
  }, [imagemAberta, confirmandoExclusao])

  function renderizarConteudo() {
    if (mensagem.foiDeletada) {
      return (
        <div className="message-deleted-text">
          {mensagem.textoApagado || "Esta mensagem foi deletada"}
        </div>
      )
    }

    if (mensagem.conteudoTipo === "texto") {
      return <div className="message-text">{mensagem.texto}</div>
    }

    if (mensagem.conteudoTipo === "imagem") {
      return (
        <img
          src={mensagem.imagem}
          alt={`Imagem enviada por ${nomeAutor}`}
          onClick={abrirImagem}
          className="message-image-thumb"
        />
      )
    }

    if (mensagem.conteudoTipo === "audio") {
      return (
        <div className="message-audio-container">
          {mensagem.nomeArquivo && (
            <div className="message-file-name" title={mensagem.nomeArquivo}>
              {mensagem.nomeArquivo}
            </div>
          )}

          <AudioPlayerCustom src={mensagem.audio} />
        </div>
      )
    }

    return null
  }

  return (
    <>
      <div
        className={`message-row ${enviada ? "message-row-sent" : "message-row-received"}`}
      >
        {mostrarIdentidade && (
          <div className="message-author-avatar-wrap">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={`Foto de perfil de ${nomeAutor}`}
                className="message-author-avatar"
              />
            ) : (
              <div
                className="message-author-avatar-fallback"
                aria-label={`Avatar de ${nomeAutor}`}
                title={nomeAutor}
              >
                {iniciaisAutor}
              </div>
            )}
          </div>
        )}

        <div className="message-column">
          {mostrarIdentidade && (
            <div className="message-author-name" title={nomeAutor}>
              {nomeAutor}
            </div>
          )}

          <div
            className={`message-bubble ${
              enviada ? "message-bubble-sent" : "message-bubble-received"
            }`}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
          >
            {renderizarConteudo()}

            <div className="message-footer">
              {mensagem.horario && (
                <div className="message-time">{mensagem.horario}</div>
              )}

              {enviada && !mensagem.foiDeletada && hover && (
                <button
                  type="button"
                  onClick={handleApagar}
                  className="message-delete-button"
                >
                  Apagar
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {imagemAberta && !mensagem.foiDeletada && (
        <div
          className="message-image-overlay"
          onClick={fecharImagem}
          onContextMenu={fecharComBotaoDireito}
        >
          <div
            className="message-image-overlay-container"
            onClick={(e) => e.stopPropagation()}
            onContextMenu={fecharComBotaoDireito}
            onWheel={zoomScroll}
            onMouseMove={mover}
            onMouseUp={pararArrasto}
            onMouseLeave={pararArrasto}
          >
            <img
              src={mensagem.imagem}
              alt={`Imagem ampliada enviada por ${nomeAutor}`}
              draggable={false}
              onMouseDown={iniciarArrasto}
              onDoubleClick={resetarZoom}
              className="message-image-large"
              style={{
                transform: `translate(${posicao.x}px, ${posicao.y}px) scale(${zoom})`,
                cursor: arrastando ? "grabbing" : "grab",
              }}
            />

            <div className="message-zoom-controls">
              <button
                type="button"
                onClick={diminuirZoom}
                className="message-zoom-button"
              >
                −
              </button>

              <input
                type="range"
                min="1"
                max="5"
                step="0.1"
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="message-zoom-range"
                aria-label="Controle de zoom"
              />

              <div className="message-zoom-value">{zoom.toFixed(1)}x</div>

              <button
                type="button"
                onClick={aumentarZoom}
                className="message-zoom-button"
              >
                +
              </button>

              <button
                type="button"
                onClick={resetarZoom}
                className="message-zoom-reset"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmandoExclusao && (
        <div className="message-confirm-overlay" onClick={cancelarExclusao}>
          <div
            className="message-confirm-box"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="message-confirm-title">Apagar mensagem</div>

            <div className="message-confirm-text">
              Apagar esta mensagem para todos?
            </div>

            <div className="message-confirm-actions">
              <button
                type="button"
                onClick={cancelarExclusao}
                className="message-confirm-cancel"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={confirmarExclusao}
                className="message-confirm-delete"
              >
                Apagar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default MessageBubble