import { useEffect, useRef, useState } from "react"
import { Camera, MoreHorizontal, Paperclip, Send, Smile } from "lucide-react"

function MessageInput({
  enviarMensagem,
  enviarImagem,
  enviarAudio,
  podeUsarModoNpc,
  modoEnvio,
  aoEntrarModoAudrey,
  aoSairModoNpc,
}) {
  const [texto, setTexto] = useState("")
  const [menuAberto, setMenuAberto] = useState(false)
  const [menuNpcAberto, setMenuNpcAberto] = useState(false)

  const [previewImagem, setPreviewImagem] = useState(null)
  const [arquivoImagem, setArquivoImagem] = useState(null)

  const [previewAudio, setPreviewAudio] = useState(null)
  const [nomeAudio, setNomeAudio] = useState("")

  const imageInputRef = useRef(null)
  const audioInputRef = useRef(null)
  const inputMensagemRef = useRef(null)

  const modoNpcAtivo = modoEnvio?.tipo === "npc"

  function handleSubmit(e) {
    e?.preventDefault?.()

    const textoLimpo = texto.trim()
    if (!textoLimpo) return

    enviarMensagem(textoLimpo)
    setTexto("")
    setMenuAberto(false)
  }

  function handleKeyDownInput(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  function abrirImagem() {
    setMenuAberto(false)
    imageInputRef.current?.click()
  }

  function abrirAudio() {
    setMenuAberto(false)
    audioInputRef.current?.click()
  }

  function lerArquivoComoBase64(arquivo) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = () => resolve(reader.result)
      reader.onerror = reject

      reader.readAsDataURL(arquivo)
    })
  }

  async function handleImagem(e) {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return

    const objectUrl = URL.createObjectURL(arquivo)
    setArquivoImagem(arquivo)
    setPreviewImagem(objectUrl)

    e.target.value = ""
  }

  async function handleAudio(e) {
    const arquivo = e.target.files?.[0]
    if (!arquivo) return

    const base64 = await lerArquivoComoBase64(arquivo)
    setPreviewAudio(base64)
    setNomeAudio(arquivo.name)

    e.target.value = ""
  }

  function enviarImagemConfirmada() {
    if (!arquivoImagem) return

    enviarImagem(arquivoImagem)

    if (previewImagem) {
      URL.revokeObjectURL(previewImagem)
    }

    setPreviewImagem(null)
    setArquivoImagem(null)
    inputMensagemRef.current?.focus()
  }

  function cancelarImagem() {
    if (previewImagem) {
      URL.revokeObjectURL(previewImagem)
    }

    setPreviewImagem(null)
    setArquivoImagem(null)
    inputMensagemRef.current?.focus()
  }

  function enviarAudioConfirmado() {
    enviarAudio(previewAudio, nomeAudio)
    setPreviewAudio(null)
    setNomeAudio("")
    inputMensagemRef.current?.focus()
  }

  function cancelarAudio() {
    setPreviewAudio(null)
    setNomeAudio("")
    inputMensagemRef.current?.focus()
  }

  function ativarAudrey() {
    aoEntrarModoAudrey?.()
    setMenuNpcAberto(false)
    inputMensagemRef.current?.focus()
  }

  function desativarModoNpc() {
    aoSairModoNpc?.()
    setMenuNpcAberto(false)
    inputMensagemRef.current?.focus()
  }

  useEffect(() => {
    return () => {
      if (previewImagem) {
        URL.revokeObjectURL(previewImagem)
      }
    }
  }, [previewImagem])

  useEffect(() => {
    function handleKeyDownGlobal(e) {
      if (e.key === "Escape") {
        if (previewImagem) cancelarImagem()
        if (previewAudio) cancelarAudio()
        setMenuNpcAberto(false)
      }

      if (e.key === "Enter") {
        if (previewImagem) {
          e.preventDefault()
          enviarImagemConfirmada()
        }

        if (previewAudio) {
          e.preventDefault()
          enviarAudioConfirmado()
        }
      }
    }

    if (previewImagem || previewAudio || menuNpcAberto) {
      window.addEventListener("keydown", handleKeyDownGlobal)
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDownGlobal)
    }
  }, [previewImagem, previewAudio, nomeAudio, arquivoImagem, menuNpcAberto])

  return (
    <>
      {previewImagem && (
        <div className="input-preview-overlay">
          <div className="input-preview-container">
            <div className="input-preview-title">Preview da imagem</div>

            <img
              src={previewImagem}
              alt="Preview da imagem"
              className="input-preview-image"
            />

            <div className="input-preview-hint">
              Enter envia • Esc cancela
            </div>

            <div className="input-preview-buttons">
              <button
                type="button"
                onClick={cancelarImagem}
                className="input-preview-cancel"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={enviarImagemConfirmada}
                className="input-preview-send"
              >
                Enviar
              </button>
            </div>
          </div>
        </div>
      )}

      {previewAudio && (
        <div className="input-preview-overlay">
          <div className="input-audio-preview-container">
            <div className="input-preview-title">Preview do áudio</div>

            <div className="input-preview-file-name">{nomeAudio}</div>

            <audio controls className="input-audio-player">
              <source src={previewAudio} />
              Seu navegador não suporta áudio.
            </audio>

            <div className="input-preview-hint">
              Enter envia • Esc cancela
            </div>

            <div className="input-preview-buttons">
              <button
                type="button"
                onClick={cancelarAudio}
                className="input-preview-cancel"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={enviarAudioConfirmado}
                className="input-preview-send"
              >
                Enviar
              </button>
            </div>
          </div>
        </div>
      )}

      <form className="chat-input-shell" onSubmit={handleSubmit}>
        <div className="chat-input-bar">
          <button
            type="button"
            className="chat-input-side-icon"
            aria-label="Emojis"
            title="Emojis"
          >
            <Smile size={22} strokeWidth={2.1} />
          </button>

          {podeUsarModoNpc && (
            <div className="chat-input-npc-wrap">
              <button
                type="button"
                className={`chat-input-side-icon ${
                  modoNpcAtivo ? "chat-input-side-icon-active" : ""
                }`}
                onClick={() => setMenuNpcAberto((valorAtual) => !valorAtual)}
                aria-label="Abrir menu de npc"
                title={modoNpcAtivo ? "Modo Audrey ativo" : "Modo NPC"}
              >
                <MoreHorizontal size={21} strokeWidth={2.1} />
              </button>

              {menuNpcAberto && (
                <div className="chat-input-menu chat-input-npc-menu">
                  {!modoNpcAtivo ? (
                    <button
                      type="button"
                      className="chat-input-menu-item"
                      onClick={ativarAudrey}
                    >
                      <span className="chat-input-menu-icon">🎭</span>
                      <span>Entrar no modo Audrey</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="chat-input-menu-item"
                      onClick={desativarModoNpc}
                    >
                      <span className="chat-input-menu-icon">↩</span>
                      <span>Voltar para meu perfil</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          <textarea
            ref={inputMensagemRef}
            placeholder={
              modoNpcAtivo
                ? "Enviar mensagem como Audrey"
                : "Enviar uma mensagem"
            }
            className="chat-input-field"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={handleKeyDownInput}
            rows={1}
          />

          <div className="chat-input-actions">
            <div className="chat-input-attach-wrap">
              <button
                type="button"
                className="chat-input-side-icon"
                onClick={() => setMenuAberto((valorAtual) => !valorAtual)}
                aria-label="Abrir menu de anexos"
                title="Anexar"
              >
                <Paperclip size={21} strokeWidth={2.1} />
              </button>

              {menuAberto && (
                <div className="chat-input-menu">
                  <button
                    type="button"
                    className="chat-input-menu-item"
                    onClick={abrirImagem}
                  >
                    <span className="chat-input-menu-icon">🖼</span>
                    <span>Enviar imagem</span>
                  </button>

                  <button
                    type="button"
                    className="chat-input-menu-item"
                    onClick={abrirAudio}
                  >
                    <span className="chat-input-menu-icon">🎵</span>
                    <span>Enviar áudio</span>
                  </button>
                </div>
              )}

              <input
                type="file"
                ref={imageInputRef}
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleImagem}
              />

              <input
                type="file"
                ref={audioInputRef}
                accept="audio/*"
                style={{ display: "none" }}
                onChange={handleAudio}
              />
            </div>

            <button
              type="button"
              className="chat-input-side-icon"
              onClick={abrirImagem}
              aria-label="Abrir câmera"
              title="Imagem"
            >
              <Camera size={21} strokeWidth={2.1} />
            </button>
          </div>
        </div>

        <button
          type="submit"
          className={`chat-send-button ${modoNpcAtivo ? "chat-send-button-npc" : ""}`}
          aria-label="Enviar mensagem"
          title={modoNpcAtivo ? "Enviar como Audrey" : "Enviar"}
        >
          <Send size={20} strokeWidth={2.3} />
        </button>
      </form>

      {modoNpcAtivo && (
        <div className="npc-mode-indicator">
          Modo NPC ativo: <strong>Audrey</strong>
          <button
            type="button"
            className="npc-mode-indicator-button"
            onClick={desativarModoNpc}
          >
            sair
          </button>
        </div>
      )}
    </>
  )
}

export default MessageInput