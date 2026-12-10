// Plus lent mais avec plus de PV et de dégâts.
class SlowEnemy extends Enemy {
  constructor(wave) {
    super(wave, 0.6, 3, 2, "#9b59b6")
    this.size = CELL - 5
  }
}
