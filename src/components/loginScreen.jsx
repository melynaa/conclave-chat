import { useState } from "react"

function LoginScreen({ aoEntrar, erroExterno = "" }) {
  const [username, setUsername] = useState("")
  const [senha, setSenha] = useState("")
  const [erro, setErro] = useState("")

  function handleSubmit(e) {
    e.preventDefault()

    if (!username.trim() || !senha.trim()) {
      setErro("preencha usuário e senha")
      return
    }

    setErro("")
    aoEntrar({
      username: username.trim(),
      senha: senha.trim(),
    })
  }

  return (
    <div style={styles.tela}>
      <div style={styles.card}>
        <h1 style={styles.titulo}>Ecos do Vazio</h1>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.campoGrupo}>
            <label style={styles.label}>nome de usuário</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="digite seu usuário"
              style={styles.input}
            />
          </div>

          <div style={styles.campoGrupo}>
            <label style={styles.label}>senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="digite sua senha"
              style={styles.input}
            />
          </div>

          {(erro || erroExterno) && (
            <div style={styles.erro}>{erro || erroExterno}</div>
          )}

          <button type="submit" style={styles.botao}>
            entrar
          </button>
        </form>
      </div>
    </div>
  )
}

const styles = {
  tela: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background:
      "linear-gradient(180deg, #0b141a 0%, #111b21 50%, #0f171d 100%)",
    padding: "24px",
    fontFamily: "Arial, sans-serif",
  },

  card: {
    width: "100%",
    maxWidth: "380px",
    backgroundColor: "#202c33",
    border: "1px solid #2a3942",
    borderRadius: "16px",
    padding: "28px 24px",
    boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
  },

  titulo: {
    margin: "0 0 24px 0",
    color: "#e9edef",
    fontSize: "28px",
    textAlign: "center",
  },

  form: {
    display: "flex",
    flexDirection: "column",
    gap: "18px",
  },

  campoGrupo: {
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },

  label: {
    color: "#b7c4cc",
    fontSize: "14px",
    textTransform: "lowercase",
  },

  input: {
    padding: "12px 14px",
    borderRadius: "10px",
    border: "1px solid #2a3942",
    outline: "none",
    backgroundColor: "#111b21",
    color: "#e9edef",
    fontSize: "14px",
  },

  erro: {
    color: "#ff8a80",
    fontSize: "13px",
    textAlign: "center",
  },

  botao: {
    marginTop: "4px",
    padding: "12px 16px",
    borderRadius: "10px",
    border: "none",
    backgroundColor: "#00a884",
    color: "#ffffff",
    fontSize: "15px",
    cursor: "pointer",
    textTransform: "lowercase",
  },
}

export default LoginScreen