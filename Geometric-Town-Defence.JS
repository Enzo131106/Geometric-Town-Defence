const q5 = new Q5()

const CELL = 70

const TOWNHALL_MAX_LEVEL = 5
const TOWNHALL_UPGRADE_COST = [3000, 10000, 10000, 50000, 100000]
const TOWNHALL_REGEN_TICKS = [0, 180, 120, 90, 60, 30]

const towers = []
const enemies = []
const bullet = []

let coins
let townhall
let waves
let grid

let gameState = "playing"
let gameMode = "navigation"
let paused = false
let manualPause = false
let tick = 0
let speed = 1
let towersBought = 0
let draggingTower = null

let modeMessageStart = -120
let speedMessageStart = -120
let upgradeMessage = null

let tutorialShown = false
let mergeTutorialShown = false
let tutorialStep = "press"
let speedTutorial = false
let speedTutorialShown = false
let townhallTutorial = false
let townhallTutorialShown = false

q5.setup = function () {
  q5.createCanvas(q5.windowWidth, q5.windowHeight)
  townhall = new Townhall()
  coins = new Coins()
  grid = drawGrid()
  waves = new Wave()
}

function drawGrid() {
  const Grid = q5.createGraphics(q5.width, q5.height)
  Grid.stroke(255, 200)

  for (let x = 0; x <= Grid.width; x += CELL) {
    Grid.line(x, 0, x, Grid.height)
  }

  for (let y = 0; y <= Grid.height; y += CELL) {
    Grid.line(0, y, Grid.width, y)
  }

  return Grid
}

function displayGameOver() {
  q5.background(30)

  q5.fill(255)
  q5.textAlign(q5.CENTER, q5.CENTER)
  q5.textSize(Math.min(50, q5.width * 0.09, q5.height * 0.1))
  q5.text("GAME OVER", q5.width / 2, q5.height * 0.28)

  q5.textSize(Math.min(24, q5.width * 0.06, q5.height * 0.06))
  q5.text(`Vague atteinte : ${waves.number}`, q5.width / 2, q5.height * 0.4)
  q5.text("Appuyez sur R pour rejouer", q5.width / 2, q5.height * 0.58)
}

function restartGame() {
  towers.length = 0
  enemies.length = 0
  bullet.length = 0
  draggingTower = null
  towersBought = 0

  townhall = new Townhall()
  coins = new Coins()
  waves = new Wave()

  gameState = "playing"
  gameMode = "navigation"
  paused = false
  manualPause = false
  speed = 1

  modeMessageStart = -120
  speedMessageStart = -120
  upgradeMessage = null

  tutorialShown = false
  mergeTutorialShown = false
  tutorialStep = "press"
  speedTutorial = false
  speedTutorialShown = false
  townhallTutorial = false
  townhallTutorialShown = false
}

function darkScreen(alpha) {
  q5.rectMode(q5.CORNER)
  q5.noStroke()
  q5.fill(0, alpha)
  q5.rect(0, 0, q5.width, q5.height)
}

function tutorialBox(message, maxWidth, yFactor = 0.22) {
  const x = q5.width / 2
  const y = q5.height * yFactor
  const size = Math.min(20, q5.width * 0.05, q5.height * 0.05)
  const lines = message.split("\n")
  const lineHeight = size * 1.5

  q5.textSize(size)
  const widest = Math.max(...lines.map(l => q5.textWidth(l)))
  const width = Math.min(Math.max(maxWidth, widest + 40), q5.width * 0.95)
  const height = lines.length * lineHeight + 24

  q5.rectMode(q5.CENTER)
  q5.noStroke()
  q5.fill(20, 20, 20, 220)
  q5.rect(x, y, width, height, 10)

  q5.fill(255, 215, 0)
  q5.textAlign(q5.CENTER, q5.CENTER)

  for (let i = 0; i < lines.length; i++) {
    q5.text(lines[i], x, y - height / 2 + 12 + lineHeight * (i + 0.5))
  }
}

function drawTowerAt(t, x, y) {
  const oldX = t.x
  const oldY = t.y

  t.x = x
  t.y = y
  t.display()
  t.x = oldX
  t.y = oldY
}

function highlightTowers() {
  for (const t of towers) {
    q5.rectMode(q5.CENTER)
    q5.noStroke()
    q5.fill(255, 255, 255, 70)
    q5.rect(t.x, t.y, CELL, CELL)

    if (t === draggingTower) drawTowerAt(t, q5.mouseX, q5.mouseY)
    else t.display()
  }
}

function highlightTownhall() {
  q5.noStroke()
  q5.fill(255, 255, 255, 70)
  q5.circle(townhall.x, townhall.y, CELL + 16)
  townhall.display()
}

function displayTutorial() {
  if (speedTutorial) {
    darkScreen(150)
    displaySpeed()
    tutorialBox("Vague 5", 300)
    tutorialBox("Appuie sur\n→ pour accélérer le temps\n← pour ralentir le temps", 300, 0.36)
    return
  }

  if (townhallTutorial) {
    darkScreen(150)
    highlightTownhall()
    tutorialBox("Appuie sur \"U\" pour améliorer l'hôtel de ville", 520)
    return
  }

  if (tutorialStep === "place") {
    tutorialBox("Clique sur une case pour poser une tour", 520)
    return
  }

  if (tutorialStep === "close") {
    tutorialBox("Appuie sur C pour fermer le mode construction", 520)
    return
  }

  if (tutorialStep === "merge") {
    darkScreen(150)
    highlightTowers()
    tutorialBox("Glisse un triangle sur l'autre pour les fusionner", 460)
  } else {
    darkScreen(190)
    tutorialBox("Appuie sur C pour construire", 420)
  }
}

function fadingMessage(message, start, yFactor, maxWidth) {
  const elapsed = q5.frameCount - start

  if (elapsed >= 120) return

  const alpha = Math.min(255, (120 - elapsed) * 10)
  const x = q5.width / 2
  const y = q5.height * yFactor
  const width = Math.min(maxWidth, q5.width * 0.9)
  const height = Math.min(50, q5.height * 0.12)

  q5.rectMode(q5.CENTER)
  q5.noStroke()
  q5.fill(20, 20, 20, alpha * 0.85)
  q5.rect(x, y, width, height, 10)

  q5.fill(255, alpha)
  q5.textAlign(q5.CENTER, q5.CENTER)
  q5.textSize(Math.min(20, q5.width * 0.05, q5.height * 0.06))
  q5.text(message, x, y)
}

function displayUpgradeMessage() {
  if (!upgradeMessage) return

  const life = 360
  const elapsed = q5.frameCount - upgradeMessage.start

  if (elapsed >= life) {
    upgradeMessage = null
    return
  }

  const alpha = Math.min(255, (life - elapsed) * 5)
  const lines = upgradeMessage.lines
  const size = Math.min(20, q5.width * 0.05, q5.height * 0.05)
  const lineHeight = size * 1.5
  const width = Math.min(460, q5.width * 0.9)
  const height = lines.length * lineHeight + 24
  const x = q5.width / 2
  const y = q5.height * 0.38

  q5.rectMode(q5.CENTER)
  q5.noStroke()
  q5.fill(20, 20, 20, alpha * 0.85)
  q5.rect(x, y, width, height, 10)

  q5.textAlign(q5.CENTER, q5.CENTER)
  q5.textSize(size)

  for (let i = 0; i < lines.length; i++) {
    if (i === 0) q5.fill(46, 204, 113, alpha)
    else q5.fill(255, 215, 0, alpha)

    q5.text(lines[i], x, y - height / 2 + 12 + lineHeight * (i + 0.5))
  }
}

function findMergeTarget() {
  const target = towers.find(
    t => t !== draggingTower && Math.hypot(t.x - q5.mouseX, t.y - q5.mouseY) < CELL / 2
  )

  if (target && target.level === draggingTower.level && target.level < 3) return target

  return null
}

q5.draw = function () {
  if (gameState === "gameover") {
    displayGameOver()
    return
  }

  if (!tutorialShown && coins.amount > 25) {
    tutorialShown = true
    paused = true
  }

  if (!speedTutorialShown && !paused && waves.number >= 5) {
    speedTutorialShown = true
    speedTutorial = true
    paused = true
  }

  if (!townhallTutorialShown && !paused && coins.amount >= 3000) {
    townhallTutorialShown = true
    townhallTutorial = true
    paused = true
  }

  if (!paused && !manualPause) {
    for (let i = 0; i < speed; i++) {
      updateGame()

      if (gameState === "gameover") {
        displayGameOver()
        return
      }
    }
  }

  q5.background(30)

  if (gameMode === "construction") {
    q5.image(grid, 0, 0, q5.width, q5.height)
  }

  waves.display()
  townhall.display()
  townhall.healthbar()

  for (const t of towers) {
    if (t !== draggingTower) t.display()
  }

  if (draggingTower) {
    drawTowerAt(draggingTower, q5.mouseX, q5.mouseY)

    const target = findMergeTarget()

    if (target) {
      q5.noFill()
      q5.stroke(255, 255, 255, 200)
      q5.strokeWeight(3)
      q5.circle(target.x, target.y, CELL - 15)
      q5.noStroke()
    }
  }

  for (const e of enemies) e.display()
  for (const b of bullet) b.display()

  coins.display()
  fadingMessage(gameMode === "construction" ? "Mode construction" : "Mode navigation", modeMessageStart, 0.12, 280)
  fadingMessage("Impossible d'accélérer plus le jeu", speedMessageStart, 0.2, 380)
  displayUpgradeMessage()
  displaySpeed()
  displayHelp()
  displayPauseLabel()

  if (paused) displayTutorial()
}

function maxSpeed() {
  return waves.number >= 5 ? 5 : 1
}

function displaySpeed() {
  q5.fill(255)
  q5.noStroke()
  q5.textSize(24)
  q5.textAlign(q5.RIGHT, q5.TOP)
  q5.text(`${speed}x`, q5.width - 20, 55)
}

function nextTowerPrice() {
  const price = 25 * Math.pow(1.5, towersBought)

  return Math.max(1, Math.ceil(price / townhall.priceDivider))
}

function displayHelp() {
  const size = Math.min(16, q5.width * 0.04, q5.height * 0.04)
  const margin = 20
  const lineHeight = size * 1.5

  q5.noStroke()
  q5.textSize(size)

  const keys = [
    "C : mode construction / navigation",
    "P : pause",
    "U : améliorer le town hall",
    "← / → : vitesse du jeu"
  ]

  q5.textAlign(q5.LEFT, q5.BOTTOM)
  q5.fill(255, 200)

  for (let i = 0; i < keys.length; i++) {
    const y = q5.height - margin - (keys.length - 1 - i) * lineHeight
    q5.text(keys[i], margin, y)
  }

  const green = q5.color(46, 204, 113)
  const yellow = q5.color(255, 215, 0)
  const price = nextTowerPrice()
  const cost = townhall.upgradeCost

  const prices = [
    { text: `Prochaine tour : 🪙${price}`, color: coins.amount >= price ? green : yellow }
  ]

  if (cost === null) {
    prices.push({ text: "Town hall au niveau max", color: yellow })
  } else {
    prices.push({ text: `Prochain niveau de town hall : 🪙${cost}`, color: coins.amount >= cost ? green : yellow })
  }

  q5.textAlign(q5.RIGHT, q5.BOTTOM)

  for (let i = 0; i < prices.length; i++) {
    const y = q5.height - margin - (prices.length - 1 - i) * lineHeight
    q5.fill(prices[i].color)
    q5.text(prices[i].text, q5.width - margin, y)
  }
}

function displayPauseLabel() {
  if (!manualPause) return

  darkScreen(150)

  q5.rectMode(q5.CENTER)
  q5.fill(20, 20, 20, 200)
  q5.rect(q5.width / 2, q5.height * 0.5, 220, 70, 10)

  q5.fill(255)
  q5.textAlign(q5.CENTER, q5.CENTER)
  q5.textSize(28)
  q5.text("PAUSE", q5.width / 2, q5.height * 0.5)
}

function updateGame() {
  tick++

  waves.update()
  townhall.update()
  townhall.shoot()

  for (const t of towers) t.shoot()

  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i]

    e.move()

    if (e.damage()) enemies.splice(i, 1)
  }

  for (let i = bullet.length - 1; i >= 0; i--) {
    const b = bullet[i]

    b.move()

    if (b.damage() || b.outOfRange()) bullet.splice(i, 1)
  }
}

q5.windowResized = function () {
  const oldX = townhall.x
  const oldY = townhall.y

  q5.resizeCanvas(q5.windowWidth, q5.windowHeight)
  grid = drawGrid()

  townhall.x = Math.floor(q5.width / 2 / CELL) * CELL + CELL / 2
  townhall.y = Math.floor(q5.height / 2 / CELL) * CELL + CELL / 2

  const dx = townhall.x - oldX
  const dy = townhall.y - oldY

  for (const t of towers) {
    t.x += dx
    t.y += dy
  }

  for (const e of enemies) {
    e.x += dx
    e.y += dy
  }

  for (const b of bullet) {
    b.x += dx
    b.y += dy
    b.startX += dx
    b.startY += dy
  }
}

class Entity {
  constructor(x, y, size, color) {
    this.x = x
    this.y = y
    this.size = size - 15
    this.rounded = 10
    this.color = color
  }

  display() {
    q5.rectMode(q5.CENTER)
    q5.noStroke()
    q5.fill(this.color)
    q5.square(this.x, this.y, this.size, this.rounded)
  }

  polygon(sides, radius) {
    q5.beginShape()

    for (let i = 0; i < sides; i++) {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / sides
      q5.vertex(this.x + Math.cos(angle) * radius, this.y + Math.sin(angle) * radius)
    }

    q5.endShape(q5.CLOSE)
  }

  shoot() {
    if (tick - this.lastShot < this.fireRate) return

    for (const e of enemies) {
      const distance = Math.hypot(e.x - this.x, e.y - this.y)

      if (distance <= this.range) {
        const b = new Bullet(this.x, this.y, e)
        b.range = this.range + 60
        bullet.push(b)
        this.lastShot = tick
        return
      }
    }
  }
}

class Townhall extends Entity {
  constructor() {
    super(
      Math.floor(q5.width / 2 / CELL) * CELL + CELL / 2,
      Math.floor(q5.height / 2 / CELL) * CELL + CELL / 2,
      CELL,
      "#1262da"
    )

    this.hp = 100
    this.maxHp = 100
    this.upgradeLevel = 0
    this.range = 200
    this.fireRate = 60
    this.lastShot = tick
  }

  get sides() {
    return 7 + this.upgradeLevel
  }

  get priceDivider() {
    return Math.pow(2, this.upgradeLevel)
  }

  get regenTicks() {
    return TOWNHALL_REGEN_TICKS[this.upgradeLevel]
  }

  get upgradeCost() {
    if (this.upgradeLevel >= TOWNHALL_MAX_LEVEL) return null

    return TOWNHALL_UPGRADE_COST[this.upgradeLevel]
  }

  tryUpgrade() {
    const cost = this.upgradeCost

    if (cost === null) return false
    if (!coins.spend(cost)) return false

    const oldLevel = this.upgradeLevel
    const oldMax = this.maxHp

    this.upgradeLevel++
    this.maxHp += 100
    this.hp += 100
    this.color = this.levelColor()

    const regen = lvl => {
      const t = TOWNHALL_REGEN_TICKS[lvl]
      return t > 0 ? (60 / t).toFixed(1) : "0"
    }

    const divider = lvl => (lvl === 0 ? "normal" : `÷${Math.pow(2, lvl)}`)

    upgradeMessage = {
      start: q5.frameCount,
      lines: [
        `Town hall niveau ${this.upgradeLevel}/${TOWNHALL_MAX_LEVEL}`,
        `PV max : ${oldMax} → ${this.maxHp}`,
        `Régénération : ${regen(oldLevel)} → ${regen(this.upgradeLevel)} PV/s`,
        `Prix des tours : ${divider(oldLevel)} → ${divider(this.upgradeLevel)}`
      ]
    }

    return true
  }

  levelColor() {
    const blue = [18, 98, 218]
    const green = [46, 204, 113]
    const t = this.upgradeLevel / TOWNHALL_MAX_LEVEL

    const c = blue.map((v, i) => Math.round(v + (green[i] - v) * t))

    return `rgb(${c[0]}, ${c[1]}, ${c[2]})`
  }

  update() {
    if (this.regenTicks > 0 && this.hp < this.maxHp && tick % this.regenTicks === 0) {
      this.hp++
    }
  }

  display() {
    const radius = CELL / 2 - 5

    q5.noFill()
    q5.stroke(this.color)
    q5.strokeWeight(3)
    this.polygon(this.sides, radius)

    if (this.hp > 0) {
      q5.noStroke()
      q5.fill(this.color)
      this.polygon(this.sides, radius * Math.sqrt(this.hp / this.maxHp))
    }

    q5.noStroke()
  }

  damage(amount) {
    this.hp = Math.max(0, this.hp - amount)

    if (this.hp === 0) {
      gameState = "gameover"
    }
  }

  healthbar() {
    q5.fill(232, 18, 90)
    q5.textSize(24)
    q5.textAlign(q5.LEFT, q5.TOP)
    q5.text(`❤️${this.hp}`, 20, 20)
  }
}

class Tower extends Entity {
  constructor(x, y) {
    super(x, y, CELL, "#f1c40f")
    this.level = 1
    this.lastShot = 0
    this.applyStats()
  }

  applyStats() {
    if (this.level === 1) {
      this.range = 200
      this.fireRate = 60
      this.color = "#f1c40f"
    } else if (this.level === 2) {
      this.range = 300
      this.fireRate = 30
      this.color = "#e74c3c"
    } else {
      this.range = 600
      this.fireRate = 15
      this.color = "#e74c3c"
    }
  }

  upgrade() {
    this.level++
    this.applyStats()
  }

  display() {
    q5.noFill()
    q5.stroke(this.color)
    q5.strokeWeight(3)

    if (this.level === 1) this.polygon(3, CELL / 2 - 8)
    else if (this.level === 2) this.polygon(4, CELL / 2 - 5)
    else this.polygon(5, CELL / 2 - 5)

    q5.noStroke()
  }
}

class Enemy extends Entity {
  constructor(wave, speedMultiplier = 1, hpMultiplier = 1, damageMultiplier = 1, color = "red") {
    let x, y
    const side = Math.floor(q5.random(4))

    if (side === 0) {
      x = -CELL
      y = q5.random(q5.height)
    } else if (side === 1) {
      x = q5.width + CELL
      y = q5.random(q5.height)
    } else if (side === 2) {
      x = q5.random(q5.width)
      y = -CELL
    } else {
      x = q5.random(q5.width)
      y = q5.height + CELL
    }

    super(x, y, CELL, color)
    this.rounded = 50

    this.speed = Math.min(1 + (wave - 1) * 0.05, 2.5) * speedMultiplier
    this.hp = Math.max(1, Math.floor(10 * Math.pow(1.1, wave - 1) * hpMultiplier))
    this.attackDamage = Math.max(1, Math.floor(20 * Math.pow(1.05, wave - 1) * damageMultiplier))
  }

  move() {
    const dx = townhall.x - this.x
    const dy = townhall.y - this.y
    const distance = Math.hypot(dx, dy)

    if (distance === 0) return

    this.x += dx / distance * this.speed
    this.y += dy / distance * this.speed
  }

  damage() {
    const distance = Math.hypot(townhall.x - this.x, townhall.y - this.y)

    if (distance < (this.size + townhall.size) / 2) {
      townhall.damage(this.attackDamage)
      return true
    }

    return false
  }

  takeDamage(amount) {
    this.hp -= amount

    return this.hp <= 0
  }
}

class FastEnemy extends Enemy {
  constructor(wave) {
    super(wave, 1.8, 0.5, 0.5, "#f1c40f")
    this.size = CELL - 30
  }
}

class SlowEnemy extends Enemy {
  constructor(wave) {
    super(wave, 0.6, 3, 2, "#9b59b6")
    this.size = CELL - 5
  }
}

class Wave {
  constructor() {
    this.number = 1
    this.toSpawn = 1
    this.spawnTimer = tick
    this.waitTimer = 0
    this.waiting = false
  }

  update() {
    if (this.toSpawn > 0) {
      if (tick - this.spawnTimer >= 60) {
        let amount = 1

        if (q5.random() < 0.25) {
          amount = Math.floor(q5.random(3, 6))
        }

        amount = Math.min(amount, this.toSpawn)

        for (let i = 0; i < amount; i++) {
          const type = this.number === 1 ? 0 : q5.random()

          if (type < 0.5) {
            enemies.push(new Enemy(this.number))
          } else if (type < 0.8) {
            enemies.push(new FastEnemy(this.number))
          } else {
            enemies.push(new SlowEnemy(this.number))
          }
        }

        this.toSpawn -= amount
        this.spawnTimer = tick
      }
    } else if (enemies.length === 0) {
      if (!this.waiting) {
        this.waiting = true
        this.waitTimer = tick
      }

      if (tick - this.waitTimer >= 300) {
        this.number++

        if (this.number <= 5) {
          this.toSpawn = 1 + (this.number - 1) * 2
        } else {
          this.toSpawn = Math.ceil(9 * Math.pow(1.2, this.number - 5))
        }

        this.waiting = false
      }
    }
  }

  display() {
    q5.fill(255)
    q5.textSize(24)
    q5.textAlign(q5.RIGHT, q5.TOP)
    q5.text(`Wave ${this.number}`, q5.width - 20, 20)
  }
}

class Bullet {
  constructor(x, y, target) {
    this.x = x
    this.y = y
    this.startX = x
    this.startY = y
    this.speed = 5
    this.range = 200
    this.power = 20
    this.size = 10
    this.color = "yellow"

    const distance = Math.hypot(target.x - x, target.y - y) || 1

    this.dx = (target.x - x) / distance
    this.dy = (target.y - y) / distance
  }

  move() {
    this.x += this.dx * this.speed
    this.y += this.dy * this.speed
  }

  display() {
    q5.fill(this.color)
    q5.noStroke()
    q5.circle(this.x, this.y, this.size)
  }

  touches(e) {
    return Math.hypot(e.x - this.x, e.y - this.y) < (this.size + e.size) / 2
  }

  damage() {
    const victim = enemies.find(e => this.touches(e))

    if (!victim) return false

    if (victim.takeDamage(this.power)) {
      enemies.splice(enemies.indexOf(victim), 1)
      coins.add(Math.ceil(20 * Math.pow(1.05, waves.number - 1)))
    }

    return true
  }

  outOfRange() {
    const distance = Math.hypot(this.x - this.startX, this.y - this.startY)

    return distance >= this.range
  }
}

class Coins {
  constructor() {
    this.amount = 0
  }

  add(value) {
    this.amount += value
  }

  spend(value) {
    if (value > this.amount) return false

    this.amount -= value
    return true
  }

  display() {
    q5.fill(255, 215, 0)
    q5.textSize(24)
    q5.textAlign(q5.LEFT, q5.TOP)
    q5.text(`🪙${this.amount}`, 20, 55)
  }
}

q5.keyPressed = function () {
  if (gameState === "gameover") {
    if (q5.key === "r" || q5.key === "R") restartGame()
    return
  }

  const key = q5.key.toLowerCase()
  const right = q5.keyCode === 39 || q5.key === "ArrowRight"
  const left = q5.keyCode === 37 || q5.key === "ArrowLeft"

  if (!paused) {
    if (key === "p") {
      manualPause = !manualPause
      return
    }

    if (key === "u") {
      townhall.tryUpgrade()
      return
    }

    if (right) {
      if (speed < maxSpeed()) speed++
      else speedMessageStart = q5.frameCount
      return
    }

    if (left) {
      if (speed > 1) speed--
      return
    }
  }

  if (paused) {
    if (speedTutorial) {
      if (right) {
        speed = 2
        speedTutorial = false
        paused = false
      }
      return
    }

    if (townhallTutorial) {
      if (key === "u" && townhall.tryUpgrade()) {
        townhallTutorial = false
        paused = false
      }
      return
    }

    if (key === "c") {
      if (tutorialStep === "press") {
        tutorialStep = "place"
        gameMode = "construction"
        modeMessageStart = q5.frameCount
      } else if (tutorialStep === "close") {
        tutorialStep = "done"
        paused = false
        gameMode = "navigation"
        draggingTower = null
        modeMessageStart = q5.frameCount
      }
    }
    return
  }

  if (key === "c") {
    if (gameMode === "construction") {
      gameMode = "navigation"
      draggingTower = null
    } else {
      gameMode = "construction"
    }

    modeMessageStart = q5.frameCount
  }
}

q5.mousePressed = function () {
  if (gameState === "gameover") return

  if (gameMode !== "construction") return

  const clicked = towers.find(t => Math.hypot(t.x - q5.mouseX, t.y - q5.mouseY) < CELL / 2)

  if (clicked) {
    draggingTower = clicked
    return
  }

  if (paused && tutorialStep !== "place") return

  const x = Math.floor(q5.mouseX / CELL) * CELL + CELL / 2
  const y = Math.floor(q5.mouseY / CELL) * CELL + CELL / 2

  if (q5.mouseX < 0 || q5.mouseX >= q5.width || q5.mouseY < 0 || q5.mouseY >= q5.height) return

  if (x === townhall.x && y === townhall.y) return
  if (towers.some(t => t.x === x && t.y === y)) return

  const price = nextTowerPrice()

  if (coins.spend(price)) {
    towersBought++
    towers.push(new Tower(x, y))

    if (towers.length === 2 && !mergeTutorialShown) {
      mergeTutorialShown = true
      tutorialStep = "merge"
      paused = true
    } else if (tutorialStep === "place") {
      tutorialStep = "close"
    }
  }
}

q5.mouseReleased = function () {
  if (!draggingTower) return

  const target = findMergeTarget()

  if (target) {
    target.upgrade()
    towers.splice(towers.indexOf(draggingTower), 1)

    if (tutorialStep === "merge") {
      tutorialStep = "done"
      paused = false
    }
  }

  draggingTower = null
}
