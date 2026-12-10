// On récupère le système de tir de Defender.
class Tower extends Defender {
  constructor(x, y) {
    super(x, y, CELL - 15, "#f1c40f")
    this.level = 1
    this.lastShot = 0
    this.applyStats()
  }

  // Les stats de la tour changent selon son niveau.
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

  // Après une fusion, on augmente le niveau de la tour restante.
  upgrade() {
    if (this.level >= 3) return
    this.level++
    this.applyStats()
  }

  update() {
    this.shoot()
  }

  // La forme permet de reconnaître le niveau de la tour.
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
