// useGame.js — central game state and logic
import { reactive, ref, computed } from 'vue'
import { useMaze } from './useMaze.js'

export const DIFF = {
  easy:   { cols: 11, rows: 11, time: 120, enemies: 0, fog: false, lives: 5 },
  medium: { cols: 15, rows: 15, time:  90, enemies: 1, fog: false, lives: 3 },
  hard:   { cols: 21, rows: 21, time:  60, enemies: 3, fog: true,  lives: 2 },
}
const MAX_LEVELS = 5
const CHASE = { easy: 0, medium: 0.14, hard: 0.24 }
const ENEMY_TICK = { easy: 9999, medium: 6, hard: 4 }

function mkPlayer(x, y, lives) {
  return reactive({
    x, y, lives,
    score: 0,
    pu: { reveal: 1, speed: 1, freeze: 1 },
    invincible: false,
    activePU: null,
    finished: false,
  })
}

export function useGame() {
  const maze = useMaze()

  // ---- meta ----
  const screen     = ref('menu')   // menu | game | win | lose | settings | leaderboard
  const gameMode   = ref('solo')   // solo | coop | vs
  const difficulty = ref('medium')
  const paused     = ref(false)
  const level      = ref(1)
  const timeLeft   = ref(90)
  const loseReason = ref('')
  const countdown  = ref(0)

  // ---- win state ----
  const winTitle = ref('')
  const winSub   = ref('')
  const winClass = ref('win')

  // ---- players ----
  const p1 = mkPlayer(1, 1, 3)
  const p2 = mkPlayer(1, 1, 3)

  // ---- enemies ----
  const enemies    = reactive([])
  let enemyFrozen  = false

  // ---- leaderboard ----
  const leaderboard = ref(JSON.parse(localStorage.getItem('mze_v3_lb') || '[]'))

  // ---- computed ----
  const ds        = computed(() => DIFF[difficulty.value])
  const maxLives  = computed(() => ds.value.lives)
  const timerPct  = computed(() => (timeLeft.value / ds.value.time) * 100)
  const modeLabel = computed(() => ({ solo: 'SOLO', coop: 'CO-OP', vs: 'VS RACE' }[gameMode.value]))

  const p1Progress = computed(() => calcProg(p1))
  const p2Progress = computed(() => calcProg(p2))
  function calcProg(p) {
    const { x: ex, y: ey } = maze.state.exit
    if (!ex) return 0
    const total = (maze.state.cols - 2) + (maze.state.rows - 2)
    const rem   = Math.abs(p.x - ex) + Math.abs(p.y - ey)
    return Math.min(100, Math.max(0, ((total - rem) / total) * 100))
  }

  // ---- loops (managed by caller via returned handles) ----
  let _gameLoop  = null
  let _timerLoop = null
  let _eTick     = 0

  function _startLoop() {
    clearInterval(_gameLoop)
    _eTick = 0
    const ei = ENEMY_TICK[difficulty.value]
    _gameLoop = setInterval(() => {
      if (paused.value || screen.value !== 'game') return
      _eTick++
      if (_eTick >= ei) { _eTick = 0; _moveEnemies() }
    }, 200)
  }

  function _startTimer() {
    clearInterval(_timerLoop)
    _timerLoop = setInterval(() => {
      if (paused.value || screen.value !== 'game') return
      timeLeft.value--
      if (timeLeft.value <= 0) { loseReason.value = 'TIME EXPIRED'; _endGame(false) }
    }, 1000)
  }

  function _stopAll() {
    clearInterval(_gameLoop)
    clearInterval(_timerLoop)
  }

  // ---- maze / level init ----
  function _resetPlayer(p, x, y) {
    p.x = x; p.y = y
    p.score = 0; p.lives = ds.value.lives
    p.pu = { reveal: 1, speed: 1, freeze: 1 }
    p.invincible = false; p.activePU = null; p.finished = false
  }

  function initLevel(callbacks) {
    const base = ds.value.cols + (level.value - 1) * 2
    let lc = Math.min(base % 2 === 0 ? base + 1 : base, 31)
    let lr = lc
    timeLeft.value = Math.max(ds.value.time - (level.value - 1) * 5, 20)

    p1.x = 1; p1.y = 1; p1.finished = false; p1.invincible = false
    p2.x = 1; p2.y = gameMode.value === 'vs' ? lr - 2 : 1
    p2.finished = false; p2.invincible = false

    maze.generate(lc, lr)
    _spawnEnemies(ds.value.enemies + level.value - 1)
    enemyFrozen = false

    screen.value = 'game'
    paused.value = false
    _stopAll()
    callbacks?.onReady?.()

    // 3-2-1 countdown then start
    countdown.value = 3
    const cdInt = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) {
        clearInterval(cdInt)
        countdown.value = 0
        _startLoop()
        _startTimer()
        callbacks?.onGo?.()
      }
    }, 1000)
  }

  function startGame(callbacks) {
    level.value = 1; enemyFrozen = false
    _resetPlayer(p1, 1, 1)
    _resetPlayer(p2, 1, 1)
    initLevel(callbacks)
  }

  function nextLevel(callbacks) {
    level.value++
    if (level.value > MAX_LEVELS) { screen.value = 'win'; return }
    if (p1.lives < maxLives.value) p1.lives++
    p1.pu.reveal++; p1.pu.speed++; p1.pu.freeze++
    if (gameMode.value !== 'solo') {
      if (p2.lives < maxLives.value) p2.lives++
      p2.pu.reveal++; p2.pu.speed++; p2.pu.freeze++
    }
    initLevel(callbacks)
  }

  // ---- enemy spawn ----
  function _spawnEnemies(n) {
    enemies.splice(0)
    for (let i = 0; i < n; i++) {
      let ex, ey, att = 0
      do {
        ex = Math.floor(Math.random() * (maze.state.cols - 2)) + 1
        ey = Math.floor(Math.random() * (maze.state.rows - 2)) + 1
        att++
      } while ((maze.state.maze[ey][ex] !== 0 || (Math.abs(ex - 1) + Math.abs(ey - 1) < 5)) && att < 500)
      enemies.push({ x: ex, y: ey })
    }
  }

  // ---- enemy AI ----
  function _moveEnemies() {
    if (enemyFrozen) return
    const ch = CHASE[difficulty.value]
    const targets = gameMode.value === 'solo' ? [p1] : [p1, p2].filter(p => !p.finished)

    for (const e of enemies) {
      if (Math.random() < ch && targets.length) {
        const near = targets.slice().sort((a, b) =>
          (Math.abs(a.x - e.x) + Math.abs(a.y - e.y)) - (Math.abs(b.x - e.x) + Math.abs(b.y - e.y))
        )[0]
        const step = _bfs(e, near)
        if (step) { e.x = step.x; e.y = step.y }
      } else {
        const dirs = [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }]
          .sort(() => Math.random() - 0.5)
        for (const { dx, dy } of dirs) {
          const nx = e.x + dx, ny = e.y + dy
          if (nx >= 0 && nx < maze.state.cols && ny >= 0 && ny < maze.state.rows && maze.state.maze[ny][nx] !== 1) {
            e.x = nx; e.y = ny; break
          }
        }
      }
    }
    if (!p1.invincible) _checkHit(p1, 1)
    if (gameMode.value !== 'solo' && !p2.invincible) _checkHit(p2, 2)
  }

  function _bfs(from, to) {
    const q = [{ x: from.x, y: from.y, path: [] }]
    const vis = new Set([`${from.x},${from.y}`])
    while (q.length) {
      const { x, y, path } = q.shift()
      for (const { dx, dy } of [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }]) {
        const nx = x + dx, ny = y + dy, k = `${nx},${ny}`
        if (nx === to.x && ny === to.y) return path.length ? path[0] : { x: nx, y: ny }
        if (nx >= 0 && nx < maze.state.cols && ny >= 0 && ny < maze.state.rows && maze.state.maze[ny][nx] !== 1 && !vis.has(k)) {
          vis.add(k); q.push({ x: nx, y: ny, path: [...path, { x: nx, y: ny }] })
        }
      }
    }
    return null
  }

  // ---- player movement ----
  function movePlayer(pNum, dx, dy) {
    if (screen.value !== 'game' || paused.value || countdown.value > 0) return false
    const p = pNum === 1 ? p1 : p2
    if (p.finished) return false

    const nx = p.x + dx, ny = p.y + dy
    if (maze.isWall(nx, ny)) return false

    p.x = nx; p.y = ny
    p.score += difficulty.value === 'hard' ? 3 : difficulty.value === 'medium' ? 2 : 1

    const cell = maze.state.maze[ny][nx]

    // collect power-up
    if (cell >= 2 && cell <= 4) {
      const types = ['reveal', 'speed', 'freeze']
      p.pu[types[cell - 2]]++
      maze.state.maze[ny][nx] = 0
    }

    // reached exit?
    if (cell === 9) {
      if (gameMode.value === 'vs')   { _vsWin(pNum);   return true }
      if (gameMode.value === 'coop') {
        p.finished = true
        if (p1.finished && p2.finished) { _coopWin(); return true }
        return true
      }
      _soloWin()
      return true
    }

    _checkHit(p, pNum)
    return true
  }

  function _checkHit(p, pNum) {
    if (p.invincible) return
    for (const e of enemies) {
      if (e.x === p.x && e.y === p.y) { _hitPlayer(p, pNum); return }
    }
  }

  function _hitPlayer(p, pNum) {
    if (p.invincible) return
    p.lives--
    if (gameMode.value === 'coop') {
      if (p1.lives <= 0 && p2.lives <= 0) { loseReason.value = 'BOTH PLAYERS CAUGHT'; _endGame(false); return }
    } else if (p.lives <= 0) {
      loseReason.value = pNum === 1 ? 'P1 CAUGHT BY ENEMY' : 'P2 CAUGHT BY ENEMY'
      _endGame(false); return
    }
    // respawn with grace period
    const sx = pNum === 1 ? 1 : (gameMode.value === 'vs' ? maze.state.cols - 2 : 1)
    const sy = pNum === 1 ? 1 : (gameMode.value === 'vs' ? maze.state.rows - 2 : 1)
    p.x = sx; p.y = sy; p.invincible = true
    setTimeout(() => { p.invincible = false }, 2200)
  }

  // ---- power-ups ----
  function usePowerup(pNum, type) {
    if (screen.value !== 'game' || paused.value) return
    const p = pNum === 1 ? p1 : p2
    if (p.pu[type] <= 0) return
    p.pu[type]--
    p.activePU = type
    if (type === 'reveal') { setTimeout(() => { p.activePU = null }, 10000) }
    if (type === 'speed')  { setTimeout(() => { p.activePU = null },  8000) }
    if (type === 'freeze') {
      enemyFrozen = true
      setTimeout(() => { enemyFrozen = false; p.activePU = null }, 6000)
    }
  }

  // ---- win / lose ----
  function _soloWin() {
    _stopAll()
    const bonus = timeLeft.value * (difficulty.value === 'hard' ? 10 : difficulty.value === 'medium' ? 5 : 2)
    p1.score += bonus
    winTitle.value = 'ESCAPED!'; winSub.value = `LEVEL ${level.value} CLEARED`; winClass.value = 'win'
    _saveScore(); screen.value = 'win'
  }

  function _coopWin() {
    _stopAll()
    const bonus = timeLeft.value * 4; p1.score += bonus; p2.score += bonus
    winTitle.value = 'CO-OP CLEAR!'; winSub.value = 'BOTH PLAYERS ESCAPED'; winClass.value = 'win'
    _saveScore(); screen.value = 'win'
  }

  function _vsWin(pNum) {
    _stopAll()
    const bonus = timeLeft.value * 8
    if (pNum === 1) { p1.score += bonus; winTitle.value = 'P1 WINS!'; winClass.value = 'p1win' }
    else            { p2.score += bonus; winTitle.value = 'P2 WINS!'; winClass.value = 'p2win' }
    winSub.value = 'FIRST TO ESCAPE — CHAMPION!'
    _saveScore(); screen.value = 'win'
  }

  function _endGame(won) {
    _stopAll(); _saveScore()
    if (!won) screen.value = 'lose'
  }

  function _saveScore() {
    const entry = {
      mode: gameMode.value, diff: difficulty.value,
      score: Math.max(p1.score, p2.score),
      time: ds.value.time - timeLeft.value,
    }
    leaderboard.value.push(entry)
    leaderboard.value.sort((a, b) => b.score - a.score)
    leaderboard.value = leaderboard.value.slice(0, 12)
    localStorage.setItem('mze_v3_lb', JSON.stringify(leaderboard.value))
  }

  function pauseGame()  { paused.value = true }
  function resumeGame() { paused.value = false }
  function quitToMenu() { _stopAll(); paused.value = false; countdown.value = 0; screen.value = 'menu' }

  function diffColor(d) { return d === 'easy' ? '#39ff14' : d === 'medium' ? '#ffe600' : '#ff006e' }

  return {
    // state
    screen, gameMode, difficulty, paused, level, timeLeft, loseReason, countdown,
    winTitle, winSub, winClass,
    p1, p2, enemies, maze,
    leaderboard,
    // computed
    maxLives, timerPct, modeLabel, p1Progress, p2Progress,
    maxLevels: MAX_LEVELS,
    // actions
    startGame, nextLevel, initLevel,
    movePlayer, usePowerup,
    pauseGame, resumeGame, quitToMenu,
    diffColor,
  }
}
