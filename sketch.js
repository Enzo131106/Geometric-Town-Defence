const q5 = new Q5()

const CELL = 70

const TOWNHALL_MAX_LEVEL = 5
const TOWNHALL_UPGRADE_COST = [3000, 10000, 10000, 50000, 100000]
const TOWNHALL_REGEN_TICKS = [0, 180, 120, 90, 60, 30]

// Tous les objets du terrain sont dans ce tableau.
const entities = []

let coins
let townhall
let waves

// Les 4 états du jeu : partie, tutoriel, pause et fin de partie.
let gameState = "playing"
let gameMode = "navigation"
// Le tick avance uniquement quand le jeu est en cours.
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
let speedTutorialShown = false
let townhallTutorialShown = false

q5.setup = function () {
  q5.createCanvas(q5.windowWidth, q5.windowHeight)
  restartGame()
}

// On cherche le centre d'une case proche du milieu de l'écran.
function centerCell(length) {
  const cells = Math.floor(length / CELL)
  if (cells === 0) return length / 2
  return Math.min(Math.floor(length / 2 / CELL), cells - 1) * CELL + CELL / 2
}

function getTowers() {
  return entities.filter(e => e instanceof Tower && !e.removed)
}

function drawGrid() {
  q5.stroke(255, 200)
  q5.strokeWeight(1)

  for (let x = 0; x <= q5.width; x += CELL) {
    q5.line(x, 0, x, q5.height)
  }

  for (let y = 0; y <= q5.height; y += CELL) {
    q5.line(0, y, q5.width, y)
  }

  q5.noStroke()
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

// On remet tout à zéro pour commencer une nouvelle partie.
function restartGame() {
  entities.length = 0
  tick = 0
  draggingTower = null
  towersBought = 0

  townhall = new Townhall()
  entities.push(townhall)
  coins = new Coins()
  waves = new Wave()

  gameState = "playing"
  gameMode = "navigation"
  speed = 1

  modeMessageStart = -120
  speedMessageStart = -120
  upgradeMessage = null

  tutorialShown = false
  mergeTutorialShown = false
  tutorialStep = "press"
  speedTutorialShown = false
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

// On affiche la tour sous la souris sans changer sa vraie position.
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
  for (const t of getTowers()) {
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
  if (tutorialStep === "speed") {
    darkScreen(150)
    displaySpeed()
    tutorialBox("Vague 5", 300)
    tutorialBox("Appuie sur\n→ pour accélérer le temps\n← pour ralentir le temps", 300, 0.36)
    return
  }

  if (tutorialStep === "townhall") {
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

// On fusionne deux tours du même niveau, sauf si elles sont déjà au niveau 3.
function findMergeTarget() {
  if (!draggingTower) return null

  const target = getTowers().find(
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

  // On lance les tutoriels seulement si la partie est en cours.
  if (gameState === "playing") {
    if (!tutorialShown && coins.amount >= nextTowerPrice()) {
      tutorialShown = true
      tutorialStep = "press"
      gameState = "tutorial"
    } else if (!speedTutorialShown && waves.number >= 5) {
      speedTutorialShown = true
      tutorialStep = "speed"
      draggingTower = null
      gameState = "tutorial"
    } else if (!townhallTutorialShown && townhall.upgradeCost !== null && coins.amount >= townhall.upgradeCost) {
      townhallTutorialShown = true
      tutorialStep = "townhall"
      draggingTower = null
      gameState = "tutorial"
    }
  }

  if (gameState === "playing") {
    // On accélère le jeu en faisant plusieurs mises à jour par image.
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
    drawGrid()
  }

  waves.display()
  // Chaque objet utilise sa propre méthode d'affichage.
  for (const entity of entities) {
    if (!entity.removed && entity !== draggingTower) entity.display()
  }
  townhall.healthbar()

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

  coins.display()
  fadingMessage(gameMode === "construction" ? "Mode construction" : "Mode navigation", modeMessageStart, 0.12, 280)
  fadingMessage("Impossible d'accélérer plus le jeu", speedMessageStart, 0.2, 380)
  displayUpgradeMessage()
  displaySpeed()
  displayHelp()
  displayPauseLabel()

  if (gameState === "tutorial") displayTutorial()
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

// Le prix augmente à chaque achat et baisse avec les améliorations de l'hôtel de ville.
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
    "Clic : poser une tour | Glisser : fusionner",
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
  if (gameState !== "paused") return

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

  // Chaque type d'objet a sa propre méthode update().
  for (const entity of entities) {
    if (!entity.removed) entity.update()
    if (gameState === "gameover") break
  }

  // On nettoie le tableau après avoir mis les objets à jour.
  cleanEntities()
}

// On part de la fin pour ne pas sauter d'objet après une suppression.
function cleanEntities() {
  for (let i = entities.length - 1; i >= 0; i--) {
    if (entities[i].removed) entities.splice(i, 1)
  }
}

// L'IA nous a aidés à gérer le redimensionnement de la fenêtre.
q5.windowResized = function () {
  const oldX = townhall.x
  const oldY = townhall.y

  q5.resizeCanvas(q5.windowWidth, q5.windowHeight)

  // On calcule le décalage pour recentrer les objets avec l'hôtel de ville.
  const dx = centerCell(q5.width) - oldX
  const dy = centerCell(q5.height) - oldY

  for (const entity of entities) entity.shift(dx, dy)
}

q5.keyPressed = function () {
  const key = q5.key.toLowerCase()
  const right = q5.keyCode === 39 || q5.key === "ArrowRight"
  const left = q5.keyCode === 37 || q5.key === "ArrowLeft"

  // Les touches disponibles changent selon l'état du jeu.
  if (gameState === "gameover") {
    if (key === "r") restartGame()
    return
  }

  if (gameState === "paused") {
    if (key === "p") gameState = "playing"
    return
  }

  if (gameState === "tutorial") {
    if (tutorialStep === "speed" && right) {
      speed = 2
      tutorialStep = "done"
      gameState = "playing"
    } else if (tutorialStep === "townhall" && key === "u" && townhall.tryUpgrade()) {
      tutorialStep = "done"
      gameState = "playing"
    } else if (key === "c" && tutorialStep === "press") {
      tutorialStep = "place"
      gameMode = "construction"
      modeMessageStart = q5.frameCount
    } else if (key === "c" && tutorialStep === "close") {
      tutorialStep = "done"
      gameState = "playing"
      gameMode = "navigation"
      draggingTower = null
      modeMessageStart = q5.frameCount
    }
    return
  }

  if (key === "p") {
    gameState = "paused"
    draggingTower = null
  } else if (key === "u") {
    townhall.tryUpgrade()
  } else if (right) {
    if (speed < maxSpeed()) speed++
    else speedMessageStart = q5.frameCount
  } else if (left) {
    if (speed > 1) speed--
  } else if (key === "c") {
    gameMode = gameMode === "construction" ? "navigation" : "construction"
    draggingTower = null
    modeMessageStart = q5.frameCount
  }
}

q5.mousePressed = function () {
  if (gameState === "gameover" || gameState === "paused") return
  if (gameMode !== "construction") return

  const towers = getTowers()
  const clicked = towers.find(t => Math.hypot(t.x - q5.mouseX, t.y - q5.mouseY) < CELL / 2)

  if (clicked) {
    if (gameState === "playing" || tutorialStep === "merge") draggingTower = clicked
    return
  }

  if (gameState === "tutorial" && tutorialStep !== "place") return

  // On récupère le centre de la case sur laquelle on clique.
  const x = Math.floor(q5.mouseX / CELL) * CELL + CELL / 2
  const y = Math.floor(q5.mouseY / CELL) * CELL + CELL / 2

  // On évite de placer une tour dans une case coupée par le bord.
  if (x - CELL / 2 < 0 || x + CELL / 2 > q5.width ||
      y - CELL / 2 < 0 || y + CELL / 2 > q5.height) return

  // On vérifie que la case est libre avant de payer la tour.
  if (x === townhall.x && y === townhall.y) return
  if (towers.some(t => t.x === x && t.y === y)) return

  const price = nextTowerPrice()

  if (coins.spend(price)) {
    towersBought++
    entities.push(new Tower(x, y))

    if (towers.length === 1 && !mergeTutorialShown) {
      mergeTutorialShown = true
      tutorialStep = "merge"
      gameState = "tutorial"
    } else if (tutorialStep === "place") {
      tutorialStep = "close"
    }
  }
}

q5.mouseReleased = function () {
  if (!draggingTower) return

  const target = findMergeTarget()

  // On améliore une tour et on supprime celle qui a servi à la fusion.
  if (target) {
    target.upgrade()
    draggingTower.removed = true
    cleanEntities()

    if (tutorialStep === "merge") {
      tutorialStep = "done"
      gameState = "playing"
    }
  }

  draggingTower = null
}
