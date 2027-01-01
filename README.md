# Circle of Fifths – Music Studio (PWA)

Version de démarrage conçue pour Safari sur iPad Pro M4.

## Contenu
- Cercle des quintes interactif (12 tonalités majeures et relatives mineures affichées).
- Accords diatoniques I à vii°.
- Visualisation des notes sur un clavier d'une octave.
- Gammes majeures, mineures naturelle/harmonique/mélodique et pentatoniques.
- Créateur de progressions, lecture et copie des accords.
- Synthèse audio Web Audio : timbres simples de type piano et guitare.
- Manifeste PWA et service worker pour l'installation et le cache hors ligne.

## Installation sur iPad
Une PWA doit être publiée sur une adresse HTTPS pour que Safari puisse l'installer et que le mode hors ligne fonctionne.

1. Publier le contenu de ce dossier sur un hébergement statique HTTPS (par exemple GitHub Pages ou Netlify).
2. Ouvrir l'adresse HTTPS dans Safari sur l'iPad.
3. Toucher **Partager** puis **Sur l'écran d'accueil**.
4. Activer **Ouvrir comme app** si cette option est proposée, puis toucher **Ajouter**.
5. Ouvrir Circle of Fifths depuis l'écran d'accueil.

## Notes de test
Le fichier JavaScript a été vérifié avec `node --check` et le manifeste PWA a été validé comme JSON. L'exécution réelle dans Safari iPadOS, la sortie audio et l'installation doivent encore être vérifiées sur l'appareil.

## Limites de cette version
Les sons sont des timbres synthétiques générés par Web Audio, pas des enregistrements réalistes de piano ou de guitare. Les noms de notes sont affichés en notation à dièses pour certaines tonalités enharmoniques. L'export MIDI n'est pas encore inclus.

## Sections instruments (v1.1)
- Diagrammes d'accords guitare (accordage E-A-D-G-B-E).
- Diagrammes d'accords ukulélé (G-C-E-A).
- Manche de basse 4 cordes (E-A-D-G) avec fondamentales et autres notes d'accord jusqu'à la 12e case.
- Les sélecteurs d'accords suivent la tonalité choisie dans le cercle.


## Version 1.4 – Surlignage harmonique
Le cercle met maintenant en évidence les accords diatoniques de la tonalité sélectionnée : accords majeurs sur l'anneau extérieur, accords mineurs et diminué sur l'anneau intérieur.


## Version 2.0 – Studio, renversements et export MIDI
- Studio de progression : ajout, suppression et réorganisation des accords.
- Réglage du tempo (40 à 240 BPM) et de la durée de chaque accord.
- Couleurs harmoniques : triade, maj7, m7, 7, m7♭5, add9, 9, sus2 et sus4.
- Renversements sélectionnables à l'ajout de chaque accord.
- Lecture de la progression au tempo choisi.
- Export d'un fichier MIDI Standard (SMF, format 0, 480 ticks par temps) avec tempo et notes d'accords.
- Les sections Cercle, Accords, Gammes, Guitare, Ukulélé et Basse sont conservées.

## Version 2.1 — Visualisation du Studio
- Sélection d'un accord dans la progression pour afficher son détail.
- Aperçu des notes sur un clavier chromatique d'une octave.
- Diagrammes de repérage des notes sur guitare et ukulélé.
- Mesures numérotées et mise en évidence de l'accord sélectionné.
- Les fonctionnalités précédentes (cercle, gammes, accords, instruments, lecture et export MIDI) sont conservées.


## Version 2.2 – Bibliothèque de progressions par style
- Bibliothèque intégrée au Studio avec filtres Zouk, Séga, Kompa, Afrobeat et Musique moderne.
- 15 idées de progressions avec degrés, tempo indicatif, ambiance et description.
- Chargement direct dans le Studio : les accords sont transposés selon la tonalité sélectionnée, avec leurs couleurs harmoniques.
- La progression chargée reste modifiable, écoutable et exportable en MIDI.
- Cache PWA renouvelé pour forcer la mise à jour des fichiers sur Safari.

Les progressions sont des points de départ créatifs, pas des règles strictes propres à chaque genre. Les tempos sont indicatifs et peuvent être ajustés.


## Version 2.3 — correction d'affichage
- Sélection de l'accord courant fiabilisée dans la progression.
- Chargement d'une progression de bibliothèque avec aperçu du premier accord.
- Affichage des notes du clavier mieux espacé sur mobile.
- Cache PWA renouvelé.


## Version 2.4 – Bibliothèque de progressions corrigée
- Filtres de styles gérés par délégation d’événements.
- Cartes de progression cliquables avec chargement explicite dans le Studio.
- Accords de prévisualisation recalculés selon la tonalité sélectionnée.
- Confirmation du nom et des accords chargés.
- Cache du service worker renouvelé.
