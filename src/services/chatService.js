import { supabase } from "../lib/supabase"
import {
  carregarConversas,
  salvarConversas,
  limparConversas,
} from "./chatStorage"
import { conversasMock } from "../data/conversasMock"

const BUCKET_CHAT_MEDIA = "chat-media"
const BUCKET_PROFILE_AVATARS = "profile-avatars"

export async function listarConversas() {
  const conversasSalvas = await carregarConversas()

  if (conversasSalvas && Array.isArray(conversasSalvas)) {
    return conversasSalvas
  }

  return conversasMock
}

export async function persistirConversas(conversas) {
  await salvarConversas(conversas)
}

export async function resetarConversas() {
  await limparConversas()
  return []
}

export function pegarHorarioAtual() {
  return new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function criarMensagemTexto(texto, autor = "eu") {
  return {
    id: crypto.randomUUID(),
    autor,
    tipo: "enviada",
    conteudoTipo: "texto",
    texto,
    horario: pegarHorarioAtual(),
  }
}

export function criarMensagemImagem(url, autor = "eu") {
  return {
    id: crypto.randomUUID(),
    autor,
    tipo: "enviada",
    conteudoTipo: "imagem",
    imagem: url,
    horario: pegarHorarioAtual(),
  }
}

export function criarMensagemAudio(url, nomeArquivo = "", autor = "eu") {
  return {
    id: crypto.randomUUID(),
    autor,
    tipo: "enviada",
    conteudoTipo: "audio",
    audio: url,
    nomeArquivo,
    horario: pegarHorarioAtual(),
  }
}

export function atualizarConversaPorId(
  conversas,
  conversaAtivaId,
  novaMensagem,
  ultimaMensagem
) {
  return conversas.map((conversa) => {
    if (conversa.id !== conversaAtivaId) return conversa

    return {
      ...conversa,
      ultimaMensagem,
      horario: novaMensagem.horario,
      mensagens: [...(conversa.mensagens || []), novaMensagem],
    }
  })
}

export function deletarMensagemParaTodos(
  conversas,
  conversaAtivaId,
  mensagemId
) {
  return conversas.map((conversa) => {
    if (conversa.id !== conversaAtivaId) return conversa

    return {
      ...conversa,
      mensagens: (conversa.mensagens || []).map((mensagem) => {
        if (mensagem.id !== mensagemId) return mensagem

        return {
          ...mensagem,
          foiDeletada: true,
          textoApagado: "Esta mensagem foi deletada",
          texto: "",
          imagem: "",
          audio: "",
          nomeArquivo: "",
        }
      }),
    }
  })
}

export async function listarMensagensDoBanco() {
  const { data, error } = await supabase.from("messages").select("*")

  if (error) {
    console.error("erro ao buscar mensagens:", error)
    return []
  }

  return data
}

export async function buscarPerfilPorUsername(username) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .single()

  if (error) {
    console.error("erro ao buscar perfil por username:", error)
    return null
  }

  return data
}

export async function buscarPerfilPorId(profileId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", profileId)
    .single()

  if (error) {
    console.error("erro ao buscar perfil por id:", error)
    return null
  }

  return data
}

export async function listarConversasDoPerfil(profileId) {
  const { data, error } = await supabase
    .from("conversation_participants")
    .select(`
      conversation_id,
      conversations (
        id,
        type,
        name,
        created_at
      )
    `)
    .eq("profile_id", profileId)

  if (error) {
    console.error("erro ao listar conversas do perfil:", error)
    return []
  }

  const conversasBase = (data || [])
    .map((item) => item.conversations)
    .filter(Boolean)

  const conversasComParticipantes = await Promise.all(
    conversasBase.map(async (conversa) => {
      const { data: participantesData, error: participantesError } =
        await supabase
          .from("conversation_participants")
          .select(`
            profile_id,
            profiles (
              id,
              username,
              display_name,
              avatar_url,
              bio
            )
          `)
          .eq("conversation_id", conversa.id)

      if (participantesError) {
        console.error(
          `erro ao buscar participantes da conversa ${conversa.id}:`,
          participantesError
        )
      }

      const participantes = (participantesData || [])
        .map((item) => item.profiles)
        .filter(Boolean)
        .map((perfil) => ({
          id: perfil.id,
          username: perfil.username,
          nome: perfil.display_name || perfil.username || "Usuário",
          avatarUrl: perfil.avatar_url || "",
          bio: perfil.bio || "",
        }))

      return {
        id: conversa.id,
        nome: conversa.name || "Conversa sem nome",
        tipoConversa: conversa.type,
        ultimaMensagem: "",
        horario: "",
        status: conversa.type === "group" ? "Grupo" : "Mensagem privada",
        mensagens: [],
        participantes,
      }
    })
  )

  return conversasComParticipantes
}

export async function listarMensagensDaConversa(
  conversationId,
  nomeUsuarioAtual
) {
  const { data, error } = await supabase
    .from("messages")
    .select(`
      id,
      conversation_id,
      sender_profile_id,
      sender_mode,
      npc_name,
      content_type,
      text_content,
      media_url,
      audio_name,
      is_deleted,
      created_at,
      profiles (
        display_name,
        avatar_url
      )
    `)
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true })

  if (error) {
    console.error("erro ao listar mensagens da conversa:", error)
    return []
  }

    return (data || [])
    .filter((mensagem) => !mensagem.is_deleted)
    .map((mensagem) => {
    const autor =
      mensagem.sender_mode === "npc"
        ? mensagem.npc_name || "NPC"
        : mensagem.profiles?.display_name || "Usuário"

    const enviada = autor === nomeUsuarioAtual

    const base = {
      id: mensagem.id,
      autor,
      avatarUrl:
        mensagem.sender_mode === "npc"
          ? ""
          : mensagem.profiles?.avatar_url || "",
      tipo: enviada ? "enviada" : "recebida",
      horario: formatarHorarioBanco(mensagem.created_at),
      foiDeletada: mensagem.is_deleted,
      textoApagado: mensagem.is_deleted ? "Esta mensagem foi deletada" : "",
    }

    if (mensagem.content_type === "text") {
      return {
        ...base,
        conteudoTipo: "texto",
        texto: mensagem.is_deleted ? "" : mensagem.text_content || "",
      }
    }

    if (mensagem.content_type === "image") {
      return {
        ...base,
        conteudoTipo: "imagem",
        imagem: mensagem.is_deleted ? "" : mensagem.media_url || "",
      }
    }

    if (mensagem.content_type === "audio") {
      return {
        ...base,
        conteudoTipo: "audio",
        audio: mensagem.is_deleted ? "" : mensagem.media_url || "",
        nomeArquivo: mensagem.is_deleted ? "" : mensagem.audio_name || "",
      }
    }

    return {
      ...base,
      conteudoTipo: "texto",
      texto: "",
    }
  })
}

export async function enviarMensagemTextoNoBanco({
  conversationId,
  senderProfileId,
  texto,
}) {
  const textoLimpo = texto.trim()

  if (!conversationId || !senderProfileId || !textoLimpo) {
    return { sucesso: false, erro: "Dados inválidos para envio de texto" }
  }

  const { data, error } = await supabase
    .from("messages")
    .insert({
      conversation_id: conversationId,
      sender_profile_id: senderProfileId,
      sender_mode: "profile",
      content_type: "text",
      text_content: textoLimpo,
      media_url: null,
      audio_name: null,
      is_deleted: false,
    })
    .select()
    .single()

  if (error) {
    console.error("erro ao enviar mensagem de texto:", error)
    return { sucesso: false, erro: error }
  }

  return { sucesso: true, data }
}

function gerarNomeArquivo(arquivo) {
  const extensao = arquivo.name.includes(".")
    ? arquivo.name.split(".").pop()
    : "png"

  const nomeBase = arquivo.name
    .replace(/\.[^/.]+$/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .toLowerCase()

  return `${Date.now()}-${crypto.randomUUID()}-${nomeBase}.${extensao}`
}

export async function uploadImagemParaStorage(arquivo, senderProfileId) {
  if (!arquivo) {
    return { sucesso: false, erro: "Arquivo não informado" }
  }

  const nomeArquivo = gerarNomeArquivo(arquivo)
  const caminho = `${senderProfileId}/${nomeArquivo}`

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_CHAT_MEDIA)
    .upload(caminho, arquivo, {
      cacheControl: "3600",
      upsert: false,
    })

  if (uploadError) {
    console.error("erro ao fazer upload da imagem:", uploadError)
    return { sucesso: false, erro: uploadError }
  }

  const { data } = supabase.storage
    .from(BUCKET_CHAT_MEDIA)
    .getPublicUrl(caminho)

  return {
    sucesso: true,
    caminho,
    urlPublica: data?.publicUrl || "",
    nomeArquivo: arquivo.name,
  }
}

export async function enviarMensagemImagemNoBanco({
  conversationId,
  senderProfileId,
  arquivo,
}) {
  if (!conversationId || !senderProfileId || !arquivo) {
    return { sucesso: false, erro: "Dados inválidos para envio de imagem" }
  }

  const uploadResultado = await uploadImagemParaStorage(arquivo, senderProfileId)

  if (!uploadResultado.sucesso) {
    return uploadResultado
  }

  const { data, error } = await supabase
    .from("messages")
    .insert({
      conversation_id: conversationId,
      sender_profile_id: senderProfileId,
      sender_mode: "profile",
      content_type: "image",
      text_content: null,
      media_url: uploadResultado.urlPublica,
      audio_name: null,
      is_deleted: false,
    })
    .select()
    .single()

  if (error) {
    console.error("erro ao salvar mensagem de imagem:", error)
    return { sucesso: false, erro: error }
  }

  return {
    sucesso: true,
    data,
    urlPublica: uploadResultado.urlPublica,
  }
}

export async function apagarMensagemNoBanco(messageId) {
  if (!messageId) {
    return { sucesso: false, erro: "messageId não informado" }
  }

  const { data, error } = await supabase
    .from("messages")
    .update({
      is_deleted: true,
      text_content: null,
      media_url: null,
      audio_name: null,
    })
    .eq("id", messageId)
    .select()
    .single()

  if (error) {
    console.error("erro ao apagar mensagem no banco:", error)
    return { sucesso: false, erro: error }
  }

  return { sucesso: true, data }
}

export async function uploadAvatarParaStorage(arquivo, profileId) {
  if (!arquivo || !profileId) {
    return { sucesso: false, erro: "Dados inválidos para avatar" }
  }

  const nomeArquivo = gerarNomeArquivo(arquivo)
  const caminho = `${profileId}/${nomeArquivo}`

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_PROFILE_AVATARS)
    .upload(caminho, arquivo, {
      cacheControl: "3600",
      upsert: true,
    })

  if (uploadError) {
    console.error("erro ao fazer upload do avatar:", uploadError)
    return { sucesso: false, erro: uploadError }
  }

  const { data } = supabase.storage
    .from(BUCKET_PROFILE_AVATARS)
    .getPublicUrl(caminho)

  return {
    sucesso: true,
    caminho,
    urlPublica: data?.publicUrl || "",
  }
}

export async function atualizarPerfilNoBanco({
  profileId,
  bio,
  avatarUrl,
}) {
  if (!profileId) {
    return { sucesso: false, erro: "profileId não informado" }
  }

  const payload = {}

  if (bio !== undefined) payload.bio = bio
  if (avatarUrl !== undefined) payload.avatar_url = avatarUrl

  const { data, error } = await supabase
    .from("profiles")
    .update(payload)
    .eq("id", profileId)
    .select()
    .single()

  if (error) {
    console.error("erro ao atualizar perfil:", error)
    return { sucesso: false, erro: error }
  }

  return { sucesso: true, data }
}

export async function atualizarAvatarEBio({
  profileId,
  bio,
  arquivoAvatar,
}) {
  let avatarUrlFinal

  if (arquivoAvatar) {
    const uploadResultado = await uploadAvatarParaStorage(
      arquivoAvatar,
      profileId
    )

    if (!uploadResultado.sucesso) {
      return uploadResultado
    }

    avatarUrlFinal = uploadResultado.urlPublica
  }

  return atualizarPerfilNoBanco({
    profileId,
    bio,
    avatarUrl: avatarUrlFinal,
  })
}

function formatarHorarioBanco(dataIso) {
  if (!dataIso) return ""

  return new Date(dataIso).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  })
}