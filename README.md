# Geometric Town Defence

Projet de POO et d'art génératif — MMI 2A, semestre 3  
Option C : Tower Defense abstrait

**Réalisé par Enzo Camilo, Nicolas Boulloud et Côme Bontems.**

## Le principe du jeu

Le but du jeu est de protéger l'hôtel de ville au centre de l'écran et de survivre le plus longtemps possible. Les ennemis arrivent de tous les côtés, par vagues de plus en plus difficiles.

En éliminant des ennemis, on gagne des pièces pour acheter des tours ou améliorer l'hôtel de ville. On peut aussi fusionner deux tours du même niveau pour en obtenir une plus puissante.

Il existe trois types d'ennemis : les rouges sont classiques, les jaunes sont plus rapides et les violets sont plus lents, mais ont plus de vie.

## Comment jouer ?

Pour lancer le jeu, il suffit de télécharger le projet et d'ouvrir le fichier `index.html` dans un navigateur. Il faut garder le dossier `src` avec les autres fichiers et avoir une connexion Internet pour charger Q5.js. On peut aussi utiliser Live Server.

| Commande | Action |
| --- | --- |
| C | Activer ou quitter le mode construction |
| Clic gauche | Placer une tour sur une case libre en mode construction |
| Clic maintenu + glissement | Fusionner deux tours du même niveau en mode construction |
| P | Mettre le jeu en pause ou reprendre la partie |
| U | Améliorer l'hôtel de ville si on a assez de pièces |
| Flèches gauche / droite | Ralentir ou accélérer le jeu (jusqu'à x5 à partir de la vague 5) |
| R | Rejouer après avoir perdu |

Les différentes commandes sont expliquées dans un tutoriel au fur et à mesure de la partie.

## Note d'intention

Pour ce projet, on s'est principalement inspirés de deux jeux mobiles : Clash of Clans et The Tower.

L'idée de la grille vient de Clash of Clans, où l'on peut placer ses bâtiments sur différentes cases. On a repris ce principe pour permettre au joueur de choisir où installer ses tours autour de l'hôtel de ville. La grille apparaît seulement en mode construction pour ne pas encombrer l'écran pendant la partie.

Pour le style graphique, on s'est inspirés de The Tower. On a gardé un fond sombre, des formes géométriques simples et des couleurs qui permettent de différencier les ennemis, les tours et les projectiles, même quand il y en a beaucoup à l'écran.

Les formes servent aussi à montrer la progression dans le jeu. Les tours passent du triangle au carré, puis au pentagone lorsqu'on les fusionne. L'hôtel de ville change lui aussi de forme au fil des améliorations, et sa partie colorée diminue en fonction de ses points de vie.

## Notions de POO utilisées

- **Classes et instanciation :** il y a dix classes dans le dossier `src`. L'hôtel de ville, les pièces et les vagues sont créés au démarrage ([sketch.js, ligne 86](sketch.js#L86)). Chaque tour reçoit ses coordonnées à sa création ([sketch.js, ligne 553](sketch.js#L553)) et les caractéristiques des ennemis dépendent de la vague ([src/Wave.js, ligne 28](src/Wave.js#L28)).
- **Encapsulation :** les points de vie de l'hôtel de ville sont stockés dans `#pv` ([src/Townhall.js, ligne 3](src/Townhall.js#L3)). Le getter `hp` permet de les lire sans les modifier directement ([src/Townhall.js, ligne 23](src/Townhall.js#L23)). La méthode `damage()` vérifie que les dégâts sont valides et empêche les PV de passer sous zéro ([src/Townhall.js, ligne 122](src/Townhall.js#L122)). Le principe est le même pour les ennemis avec `#pv` et `takeDamage()` ([src/Enemy.js, ligne 3](src/Enemy.js#L3), [src/Enemy.js, ligne 69](src/Enemy.js#L69)). Les PV maximum de l'hôtel de ville sont aussi privés.
- **Héritage :** les bâtiments, les ennemis et les projectiles héritent de la classe `Entity` ([src/Entity.js, ligne 2](src/Entity.js#L2)). `Defender` hérite de cette classe et regroupe le système de tir utilisé par `Townhall` et `Tower`, ce qui évite de répéter le même code ([src/Defender.js, ligne 2](src/Defender.js#L2), [src/Townhall.js, ligne 1](src/Townhall.js#L1), [src/Tower.js, ligne 2](src/Tower.js#L2)). Les classes `FastEnemy` et `SlowEnemy` reprennent le fonctionnement d'`Enemy` mais changent ses caractéristiques grâce à `super()` ([src/FastEnemy.js, ligne 4](src/FastEnemy.js#L4), [src/SlowEnemy.js, ligne 4](src/SlowEnemy.js#L4)).
- **Polymorphisme :** les tours, l'hôtel de ville, les ennemis et les projectiles sont regroupés dans un seul tableau, `entities` ([sketch.js, ligne 10](sketch.js#L10)). Une boucle appelle la méthode `display()` de chaque objet ([sketch.js, ligne 322](sketch.js#L322)) et une autre appelle sa méthode `update()` ([sketch.js, ligne 439](sketch.js#L439)). Chaque objet réagit donc à sa façon.
- **Nettoyage de la mémoire :** quand un ennemi meurt ou qu'un projectile doit disparaître, il est marqué avec `removed` ([src/Enemy.js, ligne 72](src/Enemy.js#L72), [src/Bullet.js, ligne 19](src/Bullet.js#L19)). La fonction `cleanEntities()` enlève ces objets du tableau avec `splice()` en le parcourant à l'envers pour éviter de sauter un objet après une suppression ([sketch.js, ligne 448](sketch.js#L448)). Lors d'une fusion, la tour utilisée pour améliorer l'autre est aussi supprimée de cette manière.
- **FSM (gestion des états) :** la variable `gameState` permet de savoir si le jeu est en cours, en tutoriel, en pause ou terminé ([sketch.js, ligne 17](sketch.js#L17)). Les changements d'état se font notamment dans `keyPressed()` ([sketch.js, ligne 468](sketch.js#L468)), dans `draw()` ([sketch.js, ligne 276](sketch.js#L276)) et lorsque l'hôtel de ville perd tous ses PV ([src/Townhall.js, ligne 129](src/Townhall.js#L129)). Le mode construction est géré séparément.
- **Organisation :** chaque classe est dans son propre fichier dans le dossier `src`. Le fichier `sketch.js` sert à lancer le jeu et à gérer les interactions et les différentes boucles.

## Organisation des fichiers

- `index.html` : page du jeu et chargement des scripts.
- `style.css` : mise en page du canvas.
- `sketch.js` : fonctionnement général du jeu.
- `src/` : toutes les classes.

## Utilisation de l'IA

L'IA nous a aidés à corriger des erreurs, à comprendre l'héritage, à travailler sur certains calculs mathématiques et sur le redimensionnement de la fenêtre. Les commentaires ont aussi été relus et complétés avec son aide.

Ce travail sur les commentaires n'a pas modifié le code exécutable du jeu.

## Droits et licences

Tous droits réservés aux titulaires respectifs des droits sur le projet.
Le dépôt est accessible pour la consultation et l'apprentissage, mais il n'est pas sous licence open source. Les conditions de réutilisation figurent dans le fichier [LICENSE](LICENSE). Les bibliothèques et ressources tierces conservent leurs propres licences.
