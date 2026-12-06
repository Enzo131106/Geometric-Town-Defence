// Comportement commun aux tours et à l'hôtel de ville.
class Defender extends Entity {
  shoot() {
    if (tick - this.lastShot < this.fireRate) return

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
