// Gestion des pièces gagnées et dépensées pendant la partie.
class Coins {
  constructor() {
    this.amount = 0
  }

  add(value) {
    if (Number.isFinite(value) && value > 0) this.amount += value
  }

  // On refuse l'achat si le joueur n'a pas assez de pièces.
  spend(value) {
    if (!Number.isFinite(value) || value <= 0 || value > this.amount) return false

    this.amount -= value
    return true
  }

  display() {
    q5.fill(255, 215, 0)
    q5.textSize(24)
    q5.textAlign(q5.LEFT, q5.TOP)
    q5.text(`🪙${this.amount}`, 20, 55)
  }
}
