class Entity {
  constructor(x, y, size, color) {
    this.x = x
    this.y = y
    this.size = size
    this.rounded = 10
    this.color = color
    this.removed = false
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

  // Chaque entité peut être mise à jour et déplacée par le sketch.
  update() {}

  shift(dx, dy) {
    this.x += dx
    this.y += dy
  }
}
