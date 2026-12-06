class Enemy extends Entity {
  #pv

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

    super(x, y, CELL - 15, color)
    this.rounded = 50

    this.speed = Math.min(1 + (wave - 1) * 0.05, 2.5) * speedMultiplier
    this.#pv = Math.max(1, Math.floor(10 * Math.pow(1.1, wave - 1) * hpMultiplier))
    this.attackDamage = Math.max(1, Math.floor(20 * Math.pow(1.05, wave - 1) * damageMultiplier))
  }

  get hp() {
    return this.#pv
  }

  update() {
    this.move()
    if (this.damage()) this.removed = true
  }

  move() {
    const dx = townhall.x - this.x
    const dy = townhall.y - this.y
    const distance = Math.hypot(dx, dy)

    if (distance === 0) return

    const step = Math.min(this.speed, distance)
    this.x += dx / distance * step
    this.y += dy / distance * step
  }

  damage() {
    const distance = Math.hypot(townhall.x - this.x, townhall.y - this.y)

    if (distance < (this.size + townhall.size) / 2) {
      townhall.damage(this.attackDamage)
      return true
    }

    return false
  }

  // Retourne true une seule fois, quand l'ennemi est éliminé.
  takeDamage(amount) {
    if (this.removed || !Number.isFinite(amount) || amount <= 0) return false
    this.#pv = Math.max(0, this.#pv - amount)
    if (this.#pv === 0) this.removed = true
    return this.removed
  }
}
