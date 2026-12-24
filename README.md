# Qualité nucléaire : quiz ISO 19443

Vingt questions pour comprendre l'ISO 19443. Chaque bonne réponse enclenche un disjoncteur ; il en faut quatorze pour mettre la centrale sous tension.

**Jouer : <https://twist127-cmd.github.io/quiz-iso19443/>**

![Une question du quiz et son explication](docs/capture.png)

- Six types de questions, réparties en cinq chapitres, avec une illustration animée pour chacune.
- Reprise de la partie, entraînement par chapitre, révision des erreurs et attestation imprimable.
- Aucune donnée ne quitte le navigateur : ni cookie, ni mesure d'audience, ni requête externe.

Outil de sensibilisation interne. Il ne remplace pas le texte officiel de la norme.

## Lancer le site sur son ordinateur

Un double-clic sur `index.html` ne suffit pas : les navigateurs bloquent les modules JavaScript ouverts depuis un fichier.

1. Ouvrez le dossier dans VS Code.
2. Installez l'extension **Live Server**.
3. Faites un clic droit sur `index.html`, puis **Open with Live Server**.

Live Server ajoute son propre script à la page. La politique de sécurité du site le bloque : un message apparaît dans la console et il faut recharger la page à la main après une modification. Le site en ligne n'est pas concerné.

## Modifier une question

Tout le contenu est dans `data/questions.json`. Corrigez le texte entre guillemets, enregistrez, rechargez la page.

- `correct: true` désigne une bonne réponse. L'ordre est mélangé à l'affichage, sauf pour vrai/faux.
- Pour le type `ordre`, écrivez les éléments dans le bon ordre.
- `meta.seuil` fixe le nombre de bonnes réponses à atteindre.
- `meta.validePar` est prévu pour le nom de la personne qui a relu le contenu.

L'illustration d'une question se trouve dans `assets/scenes/qNN.svg`. Si vous changez le sens d'une question, vérifiez que son image convient toujours.

## Ajouter le logo

Remplacez `assets/brand/logo.svg` par le logo officiel, sous le même nom. Le fichier fourni est vide : tant qu'il n'est pas remplacé, seul le titre « Qualité nucléaire » s'affiche.

## Publier

Ce dépôt est déjà en ligne. Pour publier une modification :

```bash
git add .
git commit -m "fix: corrige la question 4"
git push
```

Pour publier une copie ailleurs :

1. Créez un dépôt vide sur GitHub.
2. Dans le terminal de VS Code :
   ```bash
   git init
   git add .
   git commit -m "feat: quiz ISO 19443"
   git branch -M main
   git remote add origin https://github.com/<compte>/<depot>.git
   git push -u origin main
   ```
3. Sur GitHub : **Settings > Pages > Source : Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.
4. Après quelques minutes, le site est accessible sur `https://<compte>.github.io/<depot>/`.
5. Dans `index.html`, remplacez l'adresse dans `og:url` et `og:image`. Ce sont les seules adresses complètes du site : les réseaux sociaux l'exigent.

## Choix de conception

- **Inspection (question 14) :** les zones de l'image sont doublées d'une liste à cocher, plus facile à utiliser au clavier et sur un petit écran.
- **Scènes :** elles partagent les symboles de `assets/scenes/bibliotheque.svg`. Ouvertes seules, elles paraissent donc incomplètes.
- **Score :** seul le premier essai compte. Recharger la page après avoir validé ne permet pas de répondre à nouveau.
- **Mouvement réduit :** si le système le demande, les animations deviennent des fondus courts.
- **Ancienne maquette :** `quiz-iso19443.html` est conservée pour ne pas casser les liens déjà partagés.

La police Nunito est distribuée sous licence OFL (`assets/fonts/OFL.txt`).
