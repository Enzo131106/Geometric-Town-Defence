// Les tours et l'hôtel de ville ont le même système de tir.
class Defender extends Entity {
  shoot() {
    // On attend que le délai entre deux tirs soit passé.
    if (tick - this.lastShot < this.fireRate) return

    // On tire sur le premier ennemi à portée.
    for (const e of entities) {
      if (!(e instanceof Enemy) || e.removed) continue
      const distance = Math.hypot(e.x - this.x, e.y - this.y)

      if (distance <= this.range) {
        const b = new Bullet(this.x, this.y, e)
        b.range = this.range + 60
        entities.push(b)
        this.lastShot = tick
        return
      }
    }
  }
}
