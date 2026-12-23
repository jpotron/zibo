# Zibo – Parle-lui anglais !

Jeu pour apprendre à parler anglais, pour débutants francophones de 8 à 13 ans.

- **Jouer sur PC :** double-cliquer sur `Jouer sur PC.cmd` (ouvre Microsoft Edge). Il faut Node.js, déjà installé ici.
- **En ligne (PC et téléphone) :** https://jpotron.github.io/zibo/
- **Contenu :** `js/contenu.js` (10 planètes, 100 mots, 81 phrases, 30 dialogues).
- **Niveau :** `js/niveau.js`, vérifié par `node outils/simulation.mjs`.
- **Prononciation :** `js/prononciation.js` compare la voix au mot attendu et aux fautes typiques des francophones.
- **Voix anglaise :** `voix/heart-1.pack` contient tous les textes anglais. Un texte ajouté dans `contenu.js` est lu par la voix de l’appareil tant qu’il n’est pas enregistré. Après une nouvelle génération, changer le numéro du fichier, ici et dans `js/voix.js`.
- **Mise à jour :** changer `JEU` dans `sw.js` ; `LOURD` seulement si `modele/` ou `lib/` changent.

Éléments tiers : modèle wav2vec2-base-960h (Facebook, Apache 2.0, version ONNX q4 de Xenova), onnxruntime-web 1.31.1 (Microsoft, MIT), voix anglaise « Heart » générée avec Kokoro-82M v1.0 (Apache 2.0).
