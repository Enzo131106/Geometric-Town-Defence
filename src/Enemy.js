class Enemy extends Entity {
  // Les PV ne peuvent pas être modifiés directement depuis les autres classes.
  #pv

  constructor(wave, speedMultiplier = 1, hpMultiplier = 1, damageMultiplier = 1, color = "red") {
    let x, y
    // On choisit un côté au hasard pour faire apparaître l'ennemi hors de l'écran.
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

    // Les stats augmentent avec les vagues et varient selon le type d'ennemi.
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

  // L'IA nous a aidés pour le calcul de la direction sans changer la vitesse.
  move() {
    const dx = townhall.x - this.x
    const dy = townhall.y - this.y
    const distance = Math.hypot(dx, dy)

    if (distance === 0) return

    // On limite le déplacement pour ne pas dépasser l'hôtel de ville.
    const step = Math.min(this.speed, distance)
    this.x += dx / distance * step
    this.y += dy / distance * step
  }

  // L'ennemi inflige des dégâts quand il arrive sur l'hôtel de ville.
  damage() {
    const distance = Math.hypot(townhall.x - this.x, townhall.y - this.y)

    if (distance < (this.size + townhall.size) / 2) {
      townhall.damage(this.attackDamage)
      return true
    }

    return false
  }

  // On retire les PV et on renvoie true seulement si l'ennemi vient de mourir.
  takeDamage(amount) {
    if (this.removed || !Number.isFinite(amount) || amount <= 0) return false
    this.#pv = Math.max(0, this.#pv - amount)
    if (this.#pv === 0) this.removed = true
    return this.removed
  }
}
