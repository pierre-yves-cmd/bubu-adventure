# BUBU Adventure V2 — Enfer

[Télécharger le jeu en un fichier HTML](https://github.com/pierre-yves-cmd/bubu-adventure/raw/refs/heads/main/BubuAdventure.html) et l’ouvrir dans un navigateur moderne.

![Bubu et Dudu](docs/1280home.jpg)

Bubu, le petit panda blanc aux joues roses, traverse 18 salles. Trouvez la clé dorée, puis activez le levier s’il existe et entrez dans la porte. Dudu, l’ourson brun, apparaît quand le passage est libre.

| Action | Commandes |
|---|---|
| Marcher et corriger un saut | ← → ou Q/D ou A/D |
| Monter, activer, sortir | ↑, Z ou W |
| Descendre, ramper, fouiller les étoiles | ↓ ou S |
| Saut variable | Espace, maintenir pour monter plus haut |
| Pause et nouvelle tentative | Échap et R |

Sur écran tactile, maintenez une direction à gauche et touchez le grand bouton à droite pour sauter. Le menu Options permet de couper séparément la musique et les sons et de réduire les animations. EN / FR change la langue.

![Jungle](docs/1280play.jpg)

## Records

En Aventure, chaque monde terminé allume une étoile dans Tableaux. Rejouez les salles débloquées pour améliorer leur meilleur score. En Arcade, vous disposez de trois vies pour finir la campagne. R coûte une vie. Seules les salles validées comptent. Les cinq meilleurs résultats restent sur cet appareil.

Une salle rapporte 1 000 points, chaque rubis 100 et le secret 500. Ajoutez 300 pour une salle sans échec et jusqu’à 600 pour la vitesse, moins 10 par seconde. Une mort annule le butin de la tentative. Les réglages, records et déblocages utilisent localStorage (bubu2). Effacer les données du navigateur efface ces résultats. Si le stockage est bloqué, la progression dure le temps de la page.

## Développement

- Lancer `python3 -m http.server 8000` et ouvrir http://localhost:8000/.
- Avec Node.js 20 ou plus récent, lancer `npm test` pour parcourir les 18 salles et `node bundle.mjs` pour régénérer le fichier autonome. Aucune dépendance à installer.
- Pour GitHub Pages, choisir la branche main et le dossier racine dans Settings → Pages. Adresse prévue https://pierre-yves-cmd.github.io/bubu-adventure/

Le module src/game.js définit les salles, la physique et les points. src/main.js pilote les entrées, les écrans, les langues et le stockage. src/art.js dessine sur Canvas 2D et src/sound.js synthétise la musique et les effets avec Web Audio. Personnages redessinés en Canvas à partir de la référence fournie par la créatrice du jeu. Sons synthétisés et polices système.

## Conception

Les cases sont numérotées par étage (0–6, 10–16 et 20–26). Une échelle est désignée par sa base. La simulation avance à 60 Hz. Un saut maintenu atteint environ 116 pixels, sous les 155 pixels séparant les étages. Il faut donc rejoindre les échelles. Les six images de tolérance au bord et les sept images de mémorisation du saut facilitent les départs.

Chaque étage comporte six passages. Des pièges cachés se déclenchent à proximité et suivent une séquence reproductible. Les objectifs modifient les passages, même au retour. En Aventure, les pièges mortels découverts restent indiqués pour la phase correspondante jusqu’à la sortie du tableau ou au retour au menu. En Arcade, il faut compter sur sa mémoire.

Les sauvegardes V1 restent intactes et séparées. La [première version](https://github.com/pierre-yves-cmd/bubu-adventure/tree/v1) reste disponible.

## Tests

Le solveur de tests explore plusieurs durées de saut et des stratégies de franchissement depuis une copie de la simulation. Il rejoue ensuite le parcours complet depuis le départ, sans modifier la physique. Les tests vérifient également qu’attendre au départ est sûr et que foncer à travers le tableau est fatal. Les durées simulées excluent les essais manqués et les menus.

## Danse de victoire

![Bubu et Dudu dansent](docs/dance.png)

Après chaque tableau, Bubu et Dudu dansent sur l’extrait fourni Bubu_Dudi_Dam_Dam_10s.mp3 (environ 8 secondes). Le fichier assets/victory.mp3 est aussi inclus dans le HTML autonome. Le réglage Musique coupe la chanson. Pour passer la danse, utilisez le bouton Passer, Espace, Entrée ou Échap.
