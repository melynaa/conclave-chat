import { useEffect, useRef, useState } from "react"

function formatarTempo(segundos) {
  if (!Number.isFinite(segundos)) return "0:00"

  const minutos = Math.floor(segundos / 60)
  const restoSegundos = Math.floor(segundos % 60)
    .toString()
    .padStart(2, "0")

  return `${minutos}:${restoSegundos}`
}

function AudioPlayerCustom({ src }) {
  const audioRef = useRef(null)

  const [tocando, setTocando] = useState(false)
  const [tempoAtual, setTempoAtual] = useState(0)
  const [duracao, setDuracao] = useState(0)

  function togglePlay() {
    const audio = audioRef.current
    if (!audio) return

    if (tocando) {
      audio.pause()
    } else {
      audio.play()
    }
  }

  function atualizarTempo() {
    const audio = audioRef.current
    if (!audio) return
    setTempoAtual(audio.currentTime)
  }

  function carregarDuracao() {
    const audio = audioRef.current
    if (!audio) return
    setDuracao(audio.duration || 0)
  }

  function handleFim() {
    setTocando(false)
    setTempoAtual(0)
  }

  function handleBarra(e) {
    const audio = audioRef.current
    if (!audio) return

    const novoTempo = Number(e.target.value)
    audio.currentTime = novoTempo
    setTempoAtual(novoTempo)
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    function onPlay() {
      setTocando(true)
    }

    function onPause() {
      setTocando(false)
    }

    audio.addEventListener("play", onPlay)
    audio.addEventListener("pause", onPause)
    audio.addEventListener("timeupdate", atualizarTempo)
    audio.addEventListener("loadedmetadata", carregarDuracao)
    audio.addEventListener("ended", handleFim)

    return () => {
      audio.removeEventListener("play", onPlay)
      audio.removeEventListener("pause", onPause)
      audio.removeEventListener("timeupdate", atualizarTempo)
      audio.removeEventListener("loadedmetadata", carregarDuracao)
      audio.removeEventListener("ended", handleFim)
    }
  }, [])

  return (
    <div style={styles.player}>
      <audio ref={audioRef} src={src} preload="metadata" />

      <button type="button" onClick={togglePlay} style={styles.playButton}>
        {tocando ? "❚❚" : "▶"}
      </button>

      <div style={styles.corpo}>
        <input
          type="range"
          min="0"
          max={duracao || 0}
          step="0.1"
          value={tempoAtual}
          onChange={handleBarra}
          style={styles.barra}
        />

        <div style={styles.tempos}>
          <span>{formatarTempo(tempoAtual)}</span>
          <span>{formatarTempo(duracao)}</span>
        </div>
      </div>
    </div>
  )
}

const styles = {
  player: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    backgroundColor: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "14px",
    padding: "12px",
    width: "100%",
    maxWidth: "320px",
    boxSizing: "border-box",
  },

  playButton: {
    width: "42px",
    height: "42px",
    borderRadius: "50%",
    border: "none",
    backgroundColor: "#111b21",
    color: "#e9edef",
    cursor: "pointer",
    fontSize: "16px",
    flexShrink: 0,
  },

  corpo: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    minWidth: 0,
  },

  barra: {
    width: "100%",
    cursor: "pointer",
  },

  tempos: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "11px",
    color: "#d1d7db",
    opacity: 0.9,
  },
}

export default AudioPlayerCustom