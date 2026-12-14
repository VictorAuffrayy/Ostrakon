# Ostrakon

RPG gacha mobile (iOS et Android, mode portrait) où le joueur invoque et fait combattre les dieux et héros de six mythologies du domaine public : grecque, nordique, égyptienne, chinoise, japonaise et celte.

Le joueur incarne l'Oracle. Le Voile qui séparait les mondes des dieux s'est déchiré, les six panthéons se retrouvent dans un même ciel, l'Axis, et l'Oracle est le seul que tous les dieux peuvent entendre.

## Contenu du dépôt

| Dossier | Contenu |
| --- | --- |
| [`docs/GDD.md`](docs/GDD.md) | Game design document : histoire, roster, combat, gacha, économie, conformité, budget |
| [`docs/visuels/`](docs/visuels/) | Maquettes et planches de direction artistique |
| [`prototype/index.html`](prototype/index.html) | Prototype web jouable (invocation, collection, histoire, boutique simulée) |
| [`app/`](app/) | App Expo qui affiche le prototype sur téléphone |

## Lancer le prototype

Ouvrir `prototype/index.html` dans un navigateur. Aucune installation n'est nécessaire. La progression est sauvegardée dans le navigateur.

Les achats de la boutique sont simulés : aucun paiement réel n'est possible.

### Sur téléphone avec Expo Go

L'app Expo du dossier `app/` affiche le prototype dans une WebView.

```bash
cd app && npm install && npm start
```

Scanner le QR code avec l'appareil photo (iPhone) ou avec Expo Go (Android). Le téléphone et l'ordinateur doivent être sur le même Wi-Fi ; sinon, lancer `npx expo start --tunnel`. Chaque `npm start` recopie `prototype/index.html` dans l'app.

## Direction artistique

Grèce antique pour l'interface (marbre, terre cuite, méandres, figures noires et rouges des vases) et personnages en 2D illustrés, contour net et cel-shading.

La rareté se lit au cadre de la carte :

| Rareté | Cadre |
| --- | --- |
| ★3 | Terre cuite, figures noires |
| ★4 | Fond noir, vitrail, figures rouges |
| ★5 | Or, fresque lumineuse |

Palette : rouge vin `#2A0C15`, terracotta `#C0663A`, ocre chaud `#D9A441`, bleu égyptien `#2F6F9F`, blanc chaux `#EFE8DA`, noir carbone `#1C1714`, or mat `#E7B54A`.

| Écran | Maquette |
| --- | --- |
| Guide de style | [00-guide-de-style.jpg](docs/visuels/00-guide-de-style.jpg) |
| Temple (accueil) | [02-ecran-temple.jpg](docs/visuels/02-ecran-temple.jpg) |
| Oracle (bannière) | [03-ecran-oracle-banniere.jpg](docs/visuels/03-ecran-oracle-banniere.jpg) |
| Animation d'invocation | [04-storyboard-invocation.jpg](docs/visuels/04-storyboard-invocation.jpg) |
| Résultat ×10 | [05-ecran-invocation-x10.jpg](docs/visuels/05-ecran-invocation-x10.jpg) |
| Héros (collection) | [06-ecran-heros.jpg](docs/visuels/06-ecran-heros.jpg) |
| Fiche héros | [07-ecran-fiche-heros.jpg](docs/visuels/07-ecran-fiche-heros.jpg) |
| Carte de l'Axis | [08-ecran-carte-axis.jpg](docs/visuels/08-ecran-carte-axis.jpg) |
| Combat | [09-ecran-combat.jpg](docs/visuels/09-ecran-combat.jpg) |
| Agora (boutique) | [10-ecran-agora.jpg](docs/visuels/10-ecran-agora.jpg) |

Les maquettes ont été générées avant le choix du nom : le logo et le storyboard affichent encore « Mythes ». Ils sont à régénérer avec « Ostrakon ».

## Nom

Un ostrakon est un tesson de poterie grec sur lequel on gravait un nom ou un message. Le nom renvoie à l'interface en terre cuite et aux boutons en forme de tessons.

Un jeu de cartes de 2004 porte déjà ce nom. Une recherche de marque (INPI, EUIPO, USPTO) est nécessaire avant tout dépôt ou communication publique.
