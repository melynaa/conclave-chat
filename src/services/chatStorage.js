import localforage from "localforage"

const STORAGE_KEY = "conclave_chat_conversas"

export async function carregarConversas() {
  try {
    const conversas = await localforage.getItem(STORAGE_KEY)

    if (conversas) {
      return conversas
    }

    return null
  } catch (erro) {
    console.error("erro ao carregar conversas:", erro)
    return null
  }
}

export async function salvarConversas(conversas) {
  try {
    await localforage.setItem(STORAGE_KEY, conversas)
  } catch (erro) {
    console.error("erro ao salvar conversas:", erro)
  }
}

export async function limparConversas() {
  try {
    await localforage.removeItem(STORAGE_KEY)
  } catch (erro) {
    console.error("erro ao limpar conversas:", erro)
  }
}