export const usuariosMock = [
  {
    id: "player_1",
    username: "Alloyzin",
    nome: "Alloy",
    senha: "1302",
    role: "player",
  },
  {
    id: "player_2",
    username: "SaficasPeloRock",
    nome: "Ivory",
    senha: "Echoes",
    role: "player",
  },
  {
    id: "player_3",
    username: "thomasotrem",
    nome: "Thomas",
    senha: "thomasmelhordoconclave",
    role: "player",
  },
  {
    id: "player_4",
    username: "itsbella",
    nome: "Isabella",
    senha: "7030",
    role: "player",
  },
  {
    id: "player_5",
    username: "JD",
    nome: "James",
    senha: "Donleoni70",
    role: "player",
  },
  {
    id: "mestre_1",
    username: "ExterminadorKaos",
    nome: "GM1",
    senha: "180820",
    role: "mestre",
  },
  {
    id: "mestre_2",
    username: "guztavokk",
    nome: "GM2",
    senha: "ecos1",
    role: "mestre",
  },
]

const CHAVE_USUARIO_ATUAL = "conclave_usuario_atual_id"

let usuarioAtualId = localStorage.getItem(CHAVE_USUARIO_ATUAL) || null

export async function getUsuarioAtual() {
  if (!usuarioAtualId) return null

  return usuariosMock.find((usuario) => usuario.id === usuarioAtualId) || null
}

export async function login(username, senha) {
  const usuario = usuariosMock.find(
    (item) => item.username === username && item.senha === senha
  )

  if (!usuario) {
    return null
  }

  usuarioAtualId = usuario.id
  localStorage.setItem(CHAVE_USUARIO_ATUAL, usuario.id)

  return usuario
}

export async function logout() {
  usuarioAtualId = null
  localStorage.removeItem(CHAVE_USUARIO_ATUAL)
}

export async function listarUsuariosMock() {
  return usuariosMock
}