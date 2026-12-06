class Bullet extends Entity {
  constructor(x, y, target) {
    super(x, y, 10, "yellow")
    this.startX = x
    this.startY = y
    this.speed = 5
    this.range = 200
    this.power = 20

    const distance = Math.hypot(target.x - x, target.y - y) || 1

    this.dx = (target.x - x) / distance
    this.dy = (target.y - y) / distance
  }

  update() {
    this.move()
    if (this.damage() || this.outOfRange()) this.removed = true
  }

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

  damage() {
    const victim = entities.find(e => e instanceof Enemy && !e.removed && this.touches(e))

    if (!victim) return false

    if (victim.takeDamage(this.power)) {
      coins.add(Math.ceil(20 * Math.pow(1.05, waves.number - 1)))
    }

    return true
  }

  // Un projectile disparaît après sa portée ou hors du terrain.
  outOfRange() {
    const distance = Math.hypot(this.x - this.startX, this.y - this.startY)

    return distance >= this.range ||
      this.x < -CELL || this.x > q5.width + CELL ||
      this.y < -CELL || this.y > q5.height + CELL
  }
}
