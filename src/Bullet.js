class Bullet extends Entity {
  constructor(x, y, target) {
    super(x, y, 10, "yellow")
    this.startX = x
    this.startY = y
    this.speed = 5
    this.range = 200
    this.power = 20

    // Calcul de la direction du tir au départ (aide de l'IA).
    const distance = Math.hypot(target.x - x, target.y - y) || 1

    this.dx = (target.x - x) / distance
    this.dy = (target.y - y) / distance
  }

  update() {
    this.move()
    if (this.damage() || this.outOfRange()) this.removed = true
  }

  // On décale aussi le point de départ pour garder la bonne portée.
  shift(dx, dy) {
    super.shift(dx, dy)
    this.startX += dx
    this.startY += dy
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

  // On vérifie si le projectile touche un ennemi encore en vie.
  damage() {
    const victim = entities.find(e => e instanceof Enemy && !e.removed && this.touches(e))

    if (!victim) return false

    // On gagne des pièces seulement si l'ennemi est tué.
    if (victim.takeDamage(this.power)) {
      coins.add(Math.ceil(20 * Math.pow(1.05, waves.number - 1)))
    }

    return true
  }

  // Le tir disparaît s'il va trop loin ou sort de l'écran.
  outOfRange() {
    const distance = Math.hypot(this.x - this.startX, this.y - this.startY)

    return distance >= this.range ||
      this.x < -CELL || this.x > q5.width + CELL ||
      this.y < -CELL || this.y > q5.height + CELL
  }
}
