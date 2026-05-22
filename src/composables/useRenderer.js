// useRenderer.js — canvas drawing
export function useRenderer(mazeState, cfg) {

  function calcCellSize(canvasWrap, cols, rows) {
    if (!canvasWrap) return 28
    const availW = canvasWrap.clientWidth  - 16
    const availH = canvasWrap.clientHeight - 16
    return Math.floor(Math.min(availW / cols, availH / rows))
  }

  function draw({ canvas, minimapCanvas, p1, p2, enemies, gameMode, difficulty, cellSize, fog, enemyFrozenRef }) {
    if (!canvas) return
    const { maze, cols, rows, exit, fog1, fog2 } = mazeState
    const cs = cellSize
    canvas.width  = cols * cs
    canvas.height = rows * cs
    const ctx = canvas.getContext('2d')

    const fogOn = fog
    const p1RevealFog = p1.activePU === 'reveal'
    const p2RevealFog = p2.activePU === 'reveal'

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // ---- cells ----
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const px = x * cs, py = y * cs
        const cell = maze[y][x]
        const visible = !fogOn || p1RevealFog || (gameMode !== 'solo' && p2RevealFog)
          || fog1[y][x] || (gameMode !== 'solo' && fog2[y][x])

        if (!visible) {
          ctx.fillStyle = '#030308'; ctx.fillRect(px, py, cs, cs); continue
        }

        if (cell === 1) {
          if (cfg.wallStyle === 'neon') {
            ctx.fillStyle = '#060618'; ctx.fillRect(px, py, cs, cs)
            ctx.strokeStyle = 'rgba(0,245,255,0.35)'; ctx.lineWidth = 1
            ctx.strokeRect(px + .5, py + .5, cs - 1, cs - 1)
          } else {
            ctx.fillStyle = '#0c0c25'; ctx.fillRect(px, py, cs, cs)
          }
        } else {
          ctx.fillStyle = '#080818'; ctx.fillRect(px, py, cs, cs)
          ctx.fillStyle = 'rgba(0,245,255,0.03)'; ctx.fillRect(px + cs/2 - 1, py + cs/2 - 1, 2, 2)
        }

        // exit portal
        if (cell === 9) {
          ctx.fillStyle = '#080818'; ctx.fillRect(px, py, cs, cs)
          const g = ctx.createRadialGradient(px + cs/2, py + cs/2, 2, px + cs/2, py + cs/2, cs * .6)
          g.addColorStop(0, 'rgba(57,255,20,.7)'); g.addColorStop(1, 'rgba(57,255,20,0)')
          ctx.fillStyle = g; ctx.fillRect(px, py, cs, cs)
          ctx.fillStyle = '#39ff14'; ctx.shadowColor = '#39ff14'; ctx.shadowBlur = 16
          ctx.font = `bold ${cs * .58}px monospace`
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
          ctx.fillText('⬡', px + cs/2, py + cs/2); ctx.shadowBlur = 0
        }

        // power-up cells
        if (cell >= 2 && cell <= 4) {
          const icons = ['◈', '⚡', '❄'], colors = ['#ffe600', '#00f5ff', '#bf00ff']
          ctx.fillStyle = '#080818'; ctx.fillRect(px, py, cs, cs)
          ctx.fillStyle = colors[cell - 2]; ctx.shadowColor = colors[cell - 2]; ctx.shadowBlur = 10
          ctx.font = `${cs * .5}px monospace`
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
          ctx.fillText(icons[cell - 2], px + cs/2, py + cs/2); ctx.shadowBlur = 0
        }
      }
    }

    // ---- enemies ----
    for (const e of enemies) {
      const vis = !fogOn || fog1[e.y]?.[e.x] || (gameMode !== 'solo' && fog2[e.y]?.[e.x])
      if (!vis) continue
      const px = e.x * cs, py = e.y * cs
      const col = enemyFrozenRef ? '#bf00ff' : '#ff006e'
      ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.fillStyle = col
      ctx.beginPath(); ctx.arc(px + cs/2, py + cs/2, cs * .28, 0, Math.PI * 2); ctx.fill()
      // menacing eye
      ctx.shadowBlur = 0; ctx.fillStyle = '#fff'
      ctx.fillRect(px + cs/2 - 2, py + cs/2 - 3, 4, 4)
      ctx.fillStyle = '#ff006e'
      ctx.fillRect(px + cs/2 - 1, py + cs/2 - 2, 2, 2)
    }

    // ---- players ----
    _drawPlayer(ctx, p1, cfg.p1Color, 'P1', cs, gameMode)
    if (gameMode !== 'solo') _drawPlayer(ctx, p2, '#ff6600', 'P2', cs, gameMode)

    // ---- minimap ----
    if (minimapCanvas) {
      _drawMinimap(minimapCanvas, { maze, cols, rows, p1, p2, enemies, gameMode, fog1, fog2 }, cfg.p1Color)
    }
  }

  function _drawPlayer(ctx, p, color, label, cs, gameMode) {
    if (p.finished) return
    // blink when invincible
    if (p.invincible && Math.floor(Date.now() / 140) % 2 === 0) return
    const px = p.x * cs, py = p.y * cs
    // outer glow
    ctx.shadowColor = color; ctx.shadowBlur = 22; ctx.fillStyle = color
    ctx.beginPath(); ctx.arc(px + cs/2, py + cs/2, cs * .36, 0, Math.PI * 2); ctx.fill()
    // inner core
    ctx.fillStyle = 'rgba(255,255,255,.75)'
    ctx.beginPath(); ctx.arc(px + cs/2, py + cs/2, cs * .12, 0, Math.PI * 2); ctx.fill()
    // label tag for multiplayer
    if (gameMode !== 'solo') {
      ctx.shadowBlur = 0; ctx.fillStyle = color
      ctx.font = `bold ${Math.max(8, cs * .27)}px 'Orbitron', monospace`
      ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'
      ctx.fillText(label, px + cs/2, py)
    }
    ctx.shadowBlur = 0
  }

  function _drawMinimap(mc, { maze, cols, rows, p1, p2, enemies, gameMode, fog1, fog2 }, p1Color) {
    mc.width = cols; mc.height = rows
    const ctx = mc.getContext('2d')
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const c = maze[y][x]
        ctx.fillStyle = c === 1 ? '#1a1a3a' : c === 9 ? '#39ff14' : '#060610'
        ctx.fillRect(x, y, 1, 1)
      }
    }
    ctx.fillStyle = p1Color; ctx.fillRect(p1.x, p1.y, 1, 1)
    if (gameMode !== 'solo') { ctx.fillStyle = '#ff6600'; ctx.fillRect(p2.x, p2.y, 1, 1) }
    for (const e of enemies) { ctx.fillStyle = '#ff006e'; ctx.fillRect(e.x, e.y, 1, 1) }
  }

  return { draw, calcCellSize }
}
