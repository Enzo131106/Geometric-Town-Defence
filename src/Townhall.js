class Townhall extends Defender {
  #pv
  #maxHp

  constructor() {
    super(
      centerCell(q5.width),
      centerCell(q5.height),
      CELL - 15,
      "#1262da"
    )

    this.#pv = 100
    this.#maxHp = 100
    this.upgradeLevel = 0
    this.range = 200
    this.fireRate = 60
    this.lastShot = tick
  }

  get hp() {
    return this.#pv
  }

  get maxHp() {
    return this.#maxHp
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
    const oldMax = this.#maxHp

    this.upgradeLevel++
    this.#maxHp += 100
    this.#pv = Math.min(this.#maxHp, this.#pv + 100)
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
        `PV max : ${oldMax} → ${this.#maxHp}`,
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
    if (this.regenTicks > 0 && this.#pv < this.#maxHp && tick % this.regenTicks === 0) {
      this.#pv = Math.min(this.#maxHp, this.#pv + 1)
    }
    this.shoot()
  }

  display() {
    const radius = CELL / 2 - 5

    q5.noFill()
    q5.stroke(this.color)
    q5.strokeWeight(3)
    this.polygon(this.sides, radius)

    if (this.#pv > 0) {
      q5.noStroke()
      q5.fill(this.color)
      this.polygon(this.sides, radius * Math.sqrt(this.#pv / this.#maxHp))
    }

    q5.noStroke()
  }

  damage(amount) {
    // On ignore les dégâts négatifs ou invalides.
    if (!Number.isFinite(amount) || amount <= 0) return
    this.#pv = Math.max(0, this.#pv - amount)

    if (this.#pv === 0) {
      gameState = "gameover"
      draggingTower = null
    }
  }

  healthbar() {
    q5.fill(232, 18, 90)
    q5.textSize(24)
    q5.textAlign(q5.LEFT, q5.TOP)
    q5.text(`❤️${this.#pv}`, 20, 20)
  }
}
