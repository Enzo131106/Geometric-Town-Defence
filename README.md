# Geometric Town Defence

Projet de POO et d'art génératif — MMI 2A, semestre 3  
Option C : Tower Defense abstrait

**Auteurs :** Enzo131106 et UnsoberDriver (pseudos GitHub ; noms et prénoms à compléter avant le rendu).

## Le jeu

Le but est de défendre l'hôtel de ville placé au centre de l'écran le plus longtemps possible. Des ennemis arrivent de tous les côtés par vagues. Chaque ennemi éliminé rapporte des pièces, qui permettent de construire des tourelles et d'améliorer l'hôtel de ville. Deux tours du même niveau peuvent être fusionnées pour obtenir une tour plus puissante.

Il y a trois types d'ennemis : les rouges sont classiques, les jaunes sont plus rapides et les violets sont plus lents mais plus résistants. Les vagues deviennent de plus en plus difficiles.

## Lancement et commandes

Télécharger le projet en gardant le dossier `src`, puis ouvrir `index.html` dans un navigateur. Une connexion Internet est nécessaire pour charger Q5.js. Il est aussi possible de lancer le projet avec un serveur local (Live Server par exemple).

| Commande | Action |
| --- | --- |
| C | Passer du mode navigation au mode construction et inversement |
| Clic gauche | Poser une tourelle sur une case libre en mode construction |
| Clic maintenu + glissement | Fusionner deux tours du même niveau en mode construction |
| P | Mettre en pause ou reprendre la partie |
| U | Améliorer l'hôtel de ville si le nombre de pièces est suffisant |
| Flèches gauche / droite | Ralentir ou accélérer le jeu (jusqu'à x5 à partir de la vague 5) |
| R | Recommencer après un Game Over |

Un tutoriel s'affiche au cours de la partie pour expliquer les différentes actions.

## Note d'intention

Le jeu utilise des formes géométriques simples plutôt que des images. Le fond sombre fait ressortir les couleurs des ennemis et des bâtiments. L'hôtel de ville est au centre pour que les attaques puissent arriver de tous les côtés. Sa forme évolue quand il passe au niveau supérieur et sa surface remplie représente ses points de vie.

Les tourelles prennent la forme d'un triangle, d'un carré puis d'un pentagone selon leur niveau. Les trois types d'ennemis se distinguent par leur taille, leur couleur et leur vitesse. L'idée est de pouvoir comprendre rapidement ce qui se passe à l'écran, même quand plusieurs ennemis et projectiles sont présents en même temps. La grille apparaît uniquement en mode construction pour laisser le terrain plus lisible le reste du temps.

## Bilan de conformité POO

- **Classes et instanciation :** dix classes sont réparties dans le dossier `src`. L'hôtel de ville, les pièces et les vagues sont instanciés dans [sketch.js, ligne 83](sketch.js#L83). Les tourelles sont créées avec leurs coordonnées dans [sketch.js, ligne 541](sketch.js#L541) et les ennemis avec le numéro de vague dans [src/Wave.js, ligne 26](src/Wave.js#L26).
- **Encapsulation :** les PV de l'hôtel de ville sont privés (`#pv`, [src/Townhall.js, ligne 2](src/Townhall.js#L2)) et accessibles en lecture avec le getter `hp` ([src/Townhall.js, ligne 21](src/Townhall.js#L21)). La méthode `damage()` refuse les valeurs invalides et limite les PV à zéro ([src/Townhall.js, ligne 115](src/Townhall.js#L115)). Les ennemis utilisent aussi `#pv` et `takeDamage()` ([src/Enemy.js, ligne 2](src/Enemy.js#L2), [src/Enemy.js, ligne 63](src/Enemy.js#L63)). Les PV maximum de l'hôtel de ville sont également privés.
- **Héritage :** `Entity` est la classe mère ([src/Entity.js, ligne 1](src/Entity.js#L1)). `Defender` hérite d'`Entity` et partage la logique de tir entre `Townhall` et `Tower` ([src/Defender.js, ligne 2](src/Defender.js#L2), [src/Townhall.js, ligne 1](src/Townhall.js#L1), [src/Tower.js, ligne 1](src/Tower.js#L1)). `FastEnemy` et `SlowEnemy` héritent d'`Enemy` et utilisent `super()` avec des paramètres différents ([src/FastEnemy.js, ligne 4](src/FastEnemy.js#L4), [src/SlowEnemy.js, ligne 4](src/SlowEnemy.js#L4)).
- **Polymorphisme :** une seule liste, `entities`, stocke les bâtiments, les ennemis et les projectiles ([sketch.js, ligne 10](sketch.js#L10)). Le sketch les affiche avec une boucle commune ([sketch.js, ligne 316](sketch.js#L316)) et met chacun à jour avec sa propre méthode `update()` ([sketch.js, ligne 432](sketch.js#L432)). Les filtres servent uniquement à retrouver certains objets, sans conserver de deuxième population.
- **Nettoyage mémoire :** les objets éliminés ou hors de portée sont marqués `removed` ([src/Enemy.js, ligne 66](src/Enemy.js#L66), [src/Bullet.js, ligne 18](src/Bullet.js#L18)). La fonction `cleanEntities()` les retire du tableau avec `splice()` en partant de la fin ([sketch.js, ligne 440](sketch.js#L440)). La fusion et le redémarrage suppriment aussi les objets devenus inutiles.
- **FSM :** `gameState` gère quatre états : playing, tutorial, paused et gameover ([sketch.js, ligne 17](sketch.js#L17)). Le mode construction/navigation est indépendant. Les transitions se font dans les interactions clavier ([sketch.js, ligne 458](sketch.js#L458)), la fonction de dessin ([sketch.js, ligne 271](sketch.js#L271)) et la méthode de dégâts de l'hôtel de ville ([src/Townhall.js, ligne 121](src/Townhall.js#L121)).
- **Modularité :** chaque classe a son propre fichier JavaScript dans `src`. `sketch.js` gère l'initialisation, les interactions, l'affichage global et la boucle du jeu. `index.html` charge les classes dans le bon ordre.

## Organisation des fichiers

- `index.html` : page et chargement des scripts.
- `style.css` : affichage du canvas.
- `sketch.js` : fonctionnement général du jeu.
- `src/` : classes du jeu.

