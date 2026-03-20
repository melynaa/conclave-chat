import { useEffect, useRef, useState } from "react"
import { supabase } from "./lib/supabase"
import "./styles/chat.css"
import Sidebar from "./components/sidebar"
import ChatHeader from "./components/chatheader"
import MessageBubble from "./components/messageBubble"
import MessageInput from "./components/caixademsg"
import LoginScreen from "./components/loginScreen"
import { getUsuarioAtual, login, logout } from "./services/authService"
import {
  buscarPerfilPorUsername,
  buscarPerfilPorId,
  listarConversasDoPerfil,
  listarMensagensDaConversa,
  criarMensagemAudio,
  enviarMensagemTextoNoBanco,
  enviarMensagemImagemNoBanco,
  apagarMensagemNoBanco,
  atualizarAvatarEBio,
} from "./services/chatService"

function App() {
  const [usuarioAtual, setUsuarioAtual] = useState(null)
  const [perfilBanco, setPerfilBanco] = useState(null)
  const [conversas, setConversas] = useState([])
  const [conversaAtivaId, setConversaAtivaId] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [logado, setLogado] = useState(false)
  const [animandoEntrada, setAnimandoEntrada] = useState(false)
  const [erroLogin, setErroLogin] = useState("")
  const [enviandoTexto, setEnviandoTexto] = useState(false)
  const [enviandoImagem, setEnviandoImagem] = useState(false)
  const [apagandoMensagemId, setApagandoMensagemId] = useState(null)
  const [salvandoPerfil, setSalvandoPerfil] = useState(false)

  const [modoEnvio, setModoEnvio] = useState({
    tipo: "profile",
    npcNome: null,
  })

  const fimDasMensagensRef = useRef(null)

  const conversaAtiva =
    conversas.find((conversa) => conversa.id === conversaAtivaId) || null

  const usernameAtual = (usuarioAtual?.username || "").toLowerCase()
  const roleAtual = (usuarioAtual?.role || perfilBanco?.role || "").toLowerCase()

  const podeUsarModoNpc =
    usernameAtual === "gm1" ||
    usernameAtual === "gm2" ||
    roleAtual === "gm" ||
    roleAtual === "mestre" ||
    roleAtual === "master"

  function entrarModoAudrey() {
    if (!podeUsarModoNpc) return

    setModoEnvio({
      tipo: "npc",
      npcNome: "Audrey",
    })
  }

  function sairModoNpc() {
    setModoEnvio({
      tipo: "profile",
      npcNome: null,
    })
  }

  function aplicarMensagensNaConversa(conversaId, mensagens) {
    setConversas((conversasAntigas) =>
      conversasAntigas.map((conversa) => {
        if (conversa.id !== conversaId) return conversa

        const ultimaMensagemReal = mensagens[mensagens.length - 1]

        return {
          ...conversa,
          mensagens: [...mensagens],
          ultimaMensagem: obterResumoUltimaMensagem(ultimaMensagemReal),
          horario: ultimaMensagemReal?.horario || "",
        }
      })
    )
  }

  async function recarregarConversasDoPerfil(profileId) {
    const conversasAtualizadas = await listarConversasDoPerfil(profileId)

    setConversas((conversasAntigas) =>
      conversasAtualizadas.map((novaConversa) => {
        const conversaAntiga = conversasAntigas.find(
          (item) => item.id === novaConversa.id
        )

        return {
          ...novaConversa,
          mensagens: conversaAntiga?.mensagens || [],
          ultimaMensagem: conversaAntiga?.ultimaMensagem || "",
          horario: conversaAntiga?.horario || "",
        }
      })
    )
  }

  async function carregarMensagensDaConversa(conversaId, nomeUsuario) {
    const mensagens = await listarMensagensDaConversa(conversaId, nomeUsuario)
    aplicarMensagensNaConversa(conversaId, mensagens)
    return mensagens
  }

  useEffect(() => {
    async function inicializarApp() {
      const usuario = await getUsuarioAtual()

      if (!usuario) {
        setUsuarioAtual(null)
        setPerfilBanco(null)
        setConversas([])
        setConversaAtivaId(null)
        setLogado(false)
        setCarregando(false)
        setModoEnvio({ tipo: "profile", npcNome: null })
        return
      }

      const perfil = await buscarPerfilPorUsername(usuario.username)

      if (!perfil) {
        setUsuarioAtual(usuario)
        setPerfilBanco(null)
        setConversas([])
        setConversaAtivaId(null)
        setLogado(true)
        setCarregando(false)
        setModoEnvio({ tipo: "profile", npcNome: null })
        return
      }

      const conversasDoPerfil = await listarConversasDoPerfil(perfil.id)

      setUsuarioAtual(usuario)
      setPerfilBanco(perfil)
      setConversas(conversasDoPerfil)
      setModoEnvio({ tipo: "profile", npcNome: null })

      if (conversasDoPerfil.length > 0) {
        const primeiraConversaId = conversasDoPerfil[0].id
        setConversaAtivaId(primeiraConversaId)
        await carregarMensagensDaConversa(
          primeiraConversaId,
          perfil.display_name
        )
      } else {
        setConversaAtivaId(null)
      }

      setLogado(true)
      setCarregando(false)
    }

    inicializarApp()
  }, [])

  useEffect(() => {
    if (!conversaAtiva || !logado) return
    fimDasMensagensRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [conversaAtivaId, conversaAtiva?.mensagens?.length, logado])

  useEffect(() => {
    if (!logado || !perfilBanco || !conversaAtivaId) return

    const canal = supabase
      .channel(`messages-${conversaAtivaId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversaAtivaId}`,
        },
        async () => {
          await carregarMensagensDaConversa(
            conversaAtivaId,
            perfilBanco.display_name
          )
          await recarregarConversasDoPerfil(perfilBanco.id)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(canal)
    }
  }, [conversaAtivaId, logado, perfilBanco])

  async function selecionarConversa(conversaId) {
    if (!perfilBanco) return

    setConversaAtivaId(conversaId)
    await carregarMensagensDaConversa(conversaId, perfilBanco.display_name)
  }

  async function enviarMensagem(texto) {
    if (
      !texto.trim() ||
      !usuarioAtual ||
      !conversaAtiva ||
      !perfilBanco ||
      enviandoTexto
    ) {
      return
    }

    try {
      setEnviandoTexto(true)

      const resultado = await enviarMensagemTextoNoBanco({
        conversationId: conversaAtiva.id,
        senderProfileId: perfilBanco.id,
        texto,
        senderMode: modoEnvio.tipo,
        npcName: modoEnvio.tipo === "npc" ? modoEnvio.npcNome : null,
      })

      if (!resultado.sucesso) {
        console.error("falha ao enviar mensagem de texto:", resultado.erro)
        return
      }

      await carregarMensagensDaConversa(
        conversaAtiva.id,
        perfilBanco.display_name
      )
      await recarregarConversasDoPerfil(perfilBanco.id)
    } finally {
      setEnviandoTexto(false)
    }
  }

  async function apagarMensagem(mensagemId) {
    if (!mensagemId || apagandoMensagemId === mensagemId) return

    try {
      setApagandoMensagemId(mensagemId)

      const resultado = await apagarMensagemNoBanco(mensagemId)

      if (!resultado.sucesso) {
        console.error("falha ao apagar mensagem:", resultado.erro)
        return
      }

      if (conversaAtiva && perfilBanco) {
        await carregarMensagensDaConversa(
          conversaAtiva.id,
          perfilBanco.display_name
        )
        await recarregarConversasDoPerfil(perfilBanco.id)
      }
    } finally {
      setApagandoMensagemId(null)
    }
  }

  async function enviarImagem(arquivo) {
    if (
      !arquivo ||
      !usuarioAtual ||
      !conversaAtiva ||
      !perfilBanco ||
      enviandoImagem
    ) {
      return
    }

    try {
      setEnviandoImagem(true)

      const resultado = await enviarMensagemImagemNoBanco({
        conversationId: conversaAtiva.id,
        senderProfileId: perfilBanco.id,
        arquivo,
        senderMode: modoEnvio.tipo,
        npcName: modoEnvio.tipo === "npc" ? modoEnvio.npcNome : null,
      })

      if (!resultado.sucesso) {
        console.error("falha ao enviar imagem:", resultado.erro)
        return
      }

      await carregarMensagensDaConversa(
        conversaAtiva.id,
        perfilBanco.display_name
      )
      await recarregarConversasDoPerfil(perfilBanco.id)
    } finally {
      setEnviandoImagem(false)
    }
  }

  function enviarAudio(url, nomeArquivo) {
    if (!usuarioAtual || !conversaAtiva) return

    const nomeAutor =
      modoEnvio.tipo === "npc"
        ? modoEnvio.npcNome || "NPC"
        : perfilBanco?.display_name || usuarioAtual.nome

    const novaMensagem = criarMensagemAudio(url, nomeArquivo, nomeAutor)

    console.warn(
      "envio de áudio ainda está só no front-end. texto e imagem já seguem o modo Audrey no banco."
    )

    return novaMensagem
  }

  async function salvarPerfil({ bio, arquivoAvatar }) {
    if (!perfilBanco?.id) return { sucesso: false }

    try {
      setSalvandoPerfil(true)

      const resultado = await atualizarAvatarEBio({
        profileId: perfilBanco.id,
        bio,
        arquivoAvatar,
      })

      if (!resultado.sucesso) {
        console.error("falha ao salvar perfil:", resultado.erro)
        return resultado
      }

      const perfilAtualizado = await buscarPerfilPorId(perfilBanco.id)

      if (perfilAtualizado) {
        setPerfilBanco(perfilAtualizado)
        await recarregarConversasDoPerfil(perfilBanco.id)

        if (conversaAtivaId) {
          await carregarMensagensDaConversa(
            conversaAtivaId,
            perfilAtualizado.display_name
          )
        }
      }

      return { sucesso: true }
    } finally {
      setSalvandoPerfil(false)
    }
  }

  async function handleEntrar({ username, senha }) {
    const usuario = await login(username, senha)

    if (!usuario) {
      setErroLogin("Usuário ou senha inválidos")
      return
    }

    const perfil = await buscarPerfilPorUsername(usuario.username)

    if (!perfil) {
      setErroLogin("Perfil não encontrado no banco")
      return
    }

    const conversasDoPerfil = await listarConversasDoPerfil(perfil.id)

    setErroLogin("")
    setUsuarioAtual(usuario)
    setPerfilBanco(perfil)
    setConversas(conversasDoPerfil)
    setAnimandoEntrada(true)
    setModoEnvio({ tipo: "profile", npcNome: null })

    let primeiraConversaId = null

    if (conversasDoPerfil.length > 0) {
      primeiraConversaId = conversasDoPerfil[0].id
      setConversaAtivaId(primeiraConversaId)
      await carregarMensagensDaConversa(
        primeiraConversaId,
        perfil.display_name
      )
    } else {
      setConversaAtivaId(null)
    }

    setTimeout(() => {
      setLogado(true)
      setAnimandoEntrada(false)
      setCarregando(false)
    }, 250)
  }

  async function handleSair() {
    await logout()
    setUsuarioAtual(null)
    setPerfilBanco(null)
    setConversas([])
    setConversaAtivaId(null)
    setLogado(false)
    setErroLogin("")
    setAnimandoEntrada(false)
    setEnviandoTexto(false)
    setEnviandoImagem(false)
    setApagandoMensagemId(null)
    setSalvandoPerfil(false)
    setModoEnvio({ tipo: "profile", npcNome: null })
  }

  if (carregando) {
    return (
      <div className="loading-screen">
        <p>Carregando...</p>
      </div>
    )
  }

  if (!logado) {
    return (
      <div
        style={{
          opacity: animandoEntrada ? 0 : 1,
          pointerEvents: animandoEntrada ? "none" : "auto",
          transition: "opacity 0.25s ease",
        }}
      >
        <LoginScreen aoEntrar={handleEntrar} erroExterno={erroLogin} />
      </div>
    )
  }

  return (
    <div className="app-container">
      <Sidebar
        conversas={conversas}
        conversaAtivaId={conversaAtivaId}
        aoSelecionarConversa={selecionarConversa}
        perfilAtual={perfilBanco}
        aoSalvarPerfil={salvarPerfil}
        salvandoPerfil={salvandoPerfil}
      />

      <main className="chat-area">
        <div className="top-session-bar">
          <div className="top-session-info">
            <span className="top-session-label">Conectado como</span>
            <span className="top-session-value">
              {usuarioAtual?.nome} ({usuarioAtual?.role})
            </span>
          </div>

          <button
            type="button"
            className="top-session-logout"
            onClick={handleSair}
          >
            Sair
          </button>
        </div>

        {conversaAtiva ? (
          <>
            <ChatHeader conversa={conversaAtiva} />

            <section className="messages">
              {conversaAtiva.mensagens?.map((mensagem) => (
                <MessageBubble
                  key={mensagem.id}
                  mensagem={mensagem}
                  aoApagarMensagem={apagarMensagem}
                  perfilAtualId={perfilBanco?.id}
                />
              ))}

              <div ref={fimDasMensagensRef} />
            </section>

            <div className="bottom-area">
              <MessageInput
                enviarMensagem={enviarMensagem}
                enviarImagem={enviarImagem}
                enviarAudio={enviarAudio}
                podeUsarModoNpc={podeUsarModoNpc}
                modoEnvio={modoEnvio}
                aoEntrarModoAudrey={entrarModoAudrey}
                aoSairModoNpc={sairModoNpc}
              />

              {(enviandoTexto || enviandoImagem || apagandoMensagemId) && (
                <div className="send-status">
                  {enviandoTexto && "Enviando mensagem..."}
                  {enviandoImagem && "Enviando imagem..."}
                  {!enviandoTexto &&
                    !enviandoImagem &&
                    apagandoMensagemId &&
                    "Apagando mensagem..."}
                </div>
              )}
            </div>
          </>
        ) : (
          <section className="empty-state">
            <h3>Nenhuma conversa disponível</h3>
            <p>Este usuário ainda não participa de nenhuma conversa.</p>
          </section>
        )}
      </main>
    </div>
  )
}

function obterResumoUltimaMensagem(mensagem) {
  if (!mensagem) return ""

  if (mensagem.foiDeletada) {
    return ""
  }

  if (mensagem.conteudoTipo === "texto") {
    return mensagem.texto || ""
  }

  if (mensagem.conteudoTipo === "imagem") {
    return "Imagem enviada"
  }

  if (mensagem.conteudoTipo === "audio") {
    return "Áudio enviado"
  }

  return ""
}

export default App