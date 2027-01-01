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
