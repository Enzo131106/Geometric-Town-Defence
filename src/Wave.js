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

        // À partir de la vague 2, le type d'ennemi est tiré au hasard.
        for (let i = 0; i < amount; i++) {
          const type = this.number === 1 ? 0 : q5.random()

          if (type < 0.5) {
            entities.push(new Enemy(this.number))
          } else if (type < 0.8) {
            entities.push(new FastEnemy(this.number))
          } else {
            entities.push(new SlowEnemy(this.number))
          }
        }

        this.toSpawn -= amount
        this.spawnTimer = tick
      }
    } else if (!entities.some(e => e instanceof Enemy && !e.removed)) {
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
