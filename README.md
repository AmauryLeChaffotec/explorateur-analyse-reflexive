# Explorateur d’analyse réflexive

Application web interactive, en français, tirée de l’article de Paul S. Rosenbloom,
*From Scientific Controversies to Structured Understandings: Reflective Analysis in AI,
Cognitive Science, and Computing* (arXiv 2611.38269, à paraître dans *MetaScientia*).

Aucune dépendance, aucune étape de compilation : HTML, CSS et modules JavaScript natifs.

## Lancer

```powershell
npm start
```

Puis ouvrir http://localhost:5173 (variable `PORT` pour changer de port).

```powershell
npm test
```

Les tests (`node:test`) vérifient les modèles contre les valeurs de l’article : distances
dans le cube, comparaison CA du modèle commun de la cognition et d’AlphaZero, priorités et
gloses du langage ME.

## Les six vues

| Vue | Section de l’article | Ce qu’on y fait |
| --- | --- | --- |
| Le cube | §3, analyse dichotomique | Faire tourner le cube des trois dichotomies, mesurer la distance entre deux technologies, superposer deux régions, ajouter ses propres technologies (gardées dans le navigateur). |
| Analyse réflexive | §6 et figure 1 | Suivre pas à pas un parcours dans les quatre processus et leurs liens, avec les cinq cœurs. |
| Essentielle | §2 | Activer les aspects optionnels du symbole, parcourir les trois niveaux d’intelligence, les essences et les six approches. |
| Évaluative | §4, langage CA | Saisir deux expressions CA et comparer critère par critère. |
| Relationnelle | §5, langage ME | Saisir une expression ME : arbre, paraphrase, stratégies de frontière, carte dyadique. |
| Étude de cas | §7 | Procédural / déclaratif et implicite / explicite, avec la place de l’explicite dans le cube. |

## Note sur les placements « déduit »

Certaines régions du cube (apprentissage par renforcement, MCTS, déclaratif) ne sont pas
placées explicitement dans l’article : l’application les déduit du texte et les marque
« déduit ». Les autres placements et toutes les expressions CA reprennent l’article tel quel.

## Fichiers

- `index.html`, `css/app.css` : contenu et style.
- `js/model.js`, `js/ca.js`, `js/me.js` : modèles purs (cube, langage CA, langage ME).
- `js/data.js` : contenu tiré de l’article.
- `js/view-*.js`, `js/cube.js`, `js/main.js` : rendu et interactions.
- `server.js` : petit serveur statique pour le développement.
