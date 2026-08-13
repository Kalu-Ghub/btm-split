# BTM SPLIT

Carnet d'entraînement du Batman split. Application web autonome : un seul fichier HTML, aucune dépendance externe, aucun serveur, aucun compte. Fonctionne hors-ligne. Aucune donnée ne quitte l'appareil.

**Pour l'installation pas à pas, ouvre `INSTALLATION.html` — tout se fait à la souris, sans terminal.**

---

## Le dépôt doit être PUBLIC

GitHub Pages en offre gratuite ne publie que depuis un dépôt public. Documentation GitHub : *« GitHub Pages is available in public repositories with GitHub Free and GitHub Free for organizations, and in public and private repositories with GitHub Pro, GitHub Team, GitHub Enterprise Cloud, and GitHub Enterprise Server. »*

Un dépôt privé sur un compte gratuit ne publiera simplement rien. Ce n'est pas gênant : le dépôt contient le **code** de l'app, pas tes séances. Tes données restent dans le navigateur de ton téléphone et ne sont envoyées nulle part.

---

## Où vivent les données

Dans le `localStorage` du navigateur, sur l'appareil, sous la clé `btm-split-v2`. Mesuré sur des séances réelles : **1,7 Ko par séance, 10 Ko par semaine, 1,6 Mo pour trois ans** — très loin du quota, qui monte jusqu'à 60 % de l'espace disque pour une app web autonome.

Le service worker ne met en cache que le **code**. Il ne lit ni n'écrit jamais tes séances : une mise à jour de l'app ne touche pas à ton historique.

**Le stockage est cloisonné par appareil.** iCloud synchronise les signets, les onglets et l'historique de navigation de Safari, pas les données de site web. iPhone et Mac auront donc deux bases indépendantes. Le pont est manuel et fiable :

- **Sauvegarde** produit un JSON complet — programme, bibliothèque et historique.
- **Restaurer** le réinjecte, avec fusion par identifiant de séance : réimporter deux fois le même fichier ne crée pas de doublons.

Recommandation : **l'iPhone est la source de vérité**, c'est lui qui va en salle. Le Mac sert à archiver et consulter. Exporte un JSON une fois par mois et garde-le dans iCloud Drive.

---

## Pourquoi il faut ajouter l'app à l'écran d'accueil

Safari supprime le stockage écrit par script après sept jours sans interaction avec le site. WebKit documente explicitement l'exception : *« Web applications added to the home screen are not part of Safari and thus have their own counter of days of use […] We do not expect the first-party in such a web application to have its website data deleted. »*

Une app lancée depuis l'écran d'accueil est donc à l'abri. Un simple signet dans Safari ne l'est pas.

---

## Mettre à jour l'app plus tard

1. Modifie `index.html`.
2. Incrémente `VERSION` dans `sw.js` **et** `APP_VERSION` dans `index.html` — sans ça l'ancienne version reste servie depuis le cache.
3. Renvoie les fichiers modifiés sur GitHub (bouton **Add file → Upload files**, ou glisser-déposer par-dessus).

Sur le téléphone, la nouvelle version est téléchargée en arrière-plan et une pastille **« Nouvelle version — relancer »** apparaît. Rien ne bascule en pleine séance : la mise à jour prend la main au prochain démarrage à froid. Ton historique survit dans tous les cas.

---

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `INSTALLATION.html` | Le guide pas à pas, à ouvrir en premier |
| `index.html` | L'application entière : programme, journal, historique, progression, éditeur |
| `manifest.webmanifest` | Nom, icônes, couleurs, lancement en plein écran |
| `sw.js` | Service worker : met le code en cache pour le fonctionnement hors-ligne |
| `icons/` | Icônes 64 / 180 / 192 / 512 px, dont une version *maskable* pour Android |

---

## Repères de calcul

- **Tonnage** = somme de (charge × répétitions) sur toutes les séries.
- **×2 UNI** : exercice unilatéral, tonnage compté double — tu saisis une fois.
- **PDC** : poids de corps, n'ajoute du tonnage qu'avec un lest.
- **ISO** : isométrique, exclu du tonnage — tu y notes des secondes.
- **Volume hebdomadaire** : séries directes + séries indirectes comptées 0,5, selon la méthode retenue par la méta-régression de Pelland et al. 2026 (*Sports Medicine*, 67 études, 2 058 participants, PMID 41343037). Cible 12–20 pour le haut du corps.

---

## Annexe — publication en ligne de commande

Réservée à qui préfère le terminal. La voie souris de `INSTALLATION.html` donne exactement le même résultat.

```bash
git init -b main
git add .
git commit -m "BTM SPLIT v2.1.0"
gh repo create btm-split --public --source=. --push
gh api -X POST repos/:owner/btm-split/pages -f 'source[branch]=main' -f 'source[path]=/'
gh api repos/:owner/btm-split/pages --jq .html_url
```

Note le `--public` : avec `--private`, sur un compte gratuit, la page ne sera jamais publiée.
