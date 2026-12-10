// Plus rapide et moins résistant que l'ennemi de base.
class FastEnemy extends Enemy {
  constructor(wave) {
    super(wave, 1.8, 0.5, 0.5, "#f1c40f")
    this.size = CELL - 30
  }
}
