// useMaze.js — procedural maze generator + state
import { reactive, ref } from 'vue'

export function useMaze() {
  const state = reactive({
    maze: [],      // 0=path, 1=wall, 2-4=powerup, 9=exit
    cols: 15,
    rows: 15,
    exit: { x: 0, y: 0 },
    fog1: [],      // fog-of-war for P1
    fog2: [],      // fog-of-war for P2
  })

  function generate(cols, rows) {
    state.cols = cols
    state.rows = rows
    // fill with walls
    state.maze = Array.from({ length: rows }, () => Array(cols).fill(1))
    const visited = Array.from({ length: rows }, () => Array(cols).fill(false))

    // recursive backtracker
    function carve(x, y) {
      visited[y][x] = true
      state.maze[y][x] = 0
      const dirs = [{ dx: 2, dy: 0 }, { dx: -2, dy: 0 }, { dx: 0, dy: 2 }, { dx: 0, dy: -2 }]
        .sort(() => Math.random() - 0.5)
      for (const { dx, dy } of dirs) {
        const nx = x + dx, ny = y + dy
        if (nx > 0 && nx < cols - 1 && ny > 0 && ny < rows - 1 && !visited[ny][nx]) {
          state.maze[y + dy / 2][x + dx / 2] = 0
          carve(nx, ny)
        }
      }
    }
    carve(1, 1)

    // scatter power-ups (5 of them, cycling reveal/speed/freeze = 2/3/4)
    for (let i = 0; i < 5; i++) {
      let px, py
      let attempts = 0
      do {
        px = Math.floor(Math.random() * (cols - 2)) + 1
        py = Math.floor(Math.random() * (rows - 2)) + 1
        attempts++
      } while ((state.maze[py][px] !== 0 || (px === 1 && py === 1) || (px === 1 && py === rows - 2)) && attempts < 200)
      if (state.maze[py][px] === 0) {
        state.maze[py][px] = 2 + (i % 3)  // 2=reveal, 3=speed, 4=freeze
      }
    }

    // place exit in bottom-right quadrant
    let ex = cols - 2, ey = rows - 2
    let safety = 0
    while (state.maze[ey][ex] === 1 && safety < 200) { ex--; if (ex < 2) { ex = cols - 2; ey-- }; safety++ }
    state.exit = { x: ex, y: ey }
    state.maze[ey][ex] = 9

    // init fog arrays
    state.fog1 = Array.from({ length: rows }, () => Array(cols).fill(false))
    state.fog2 = Array.from({ length: rows }, () => Array(cols).fill(false))
  }

  function revealFog(fogArr, px, py, radius = 5) {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const nx = px + dx, ny = py + dy
        if (nx >= 0 && nx < state.cols && ny >= 0 && ny < state.rows && dx * dx + dy * dy <= radius * radius) {
          fogArr[ny][nx] = true
        }
      }
    }
  }

  function collectCell(x, y) {
    const cell = state.maze[y][x]
    if (cell >= 2 && cell <= 4) state.maze[y][x] = 0
    return cell
  }

  function isWall(x, y) {
    if (x < 0 || x >= state.cols || y < 0 || y >= state.rows) return true
    return state.maze[y][x] === 1
  }

  return { state, generate, revealFog, collectCell, isWall }
}
