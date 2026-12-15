# Ostrakon : game design document

## Résumé

Ostrakon est un RPG gacha mobile free-to-play où le joueur invoque et fait combattre les dieux et héros de six mythologies. L'univers est dans le domaine public : aucune licence à payer, aucun ayant droit à qui soumettre les visuels.

**Pitch :** les panthéons du monde se sont réveillés et se disputent le ciel. Le joueur est l'Oracle, seul capable d'invoquer des dieux de toutes les cultures et de les faire combattre ensemble.

**Piliers du jeu :**

- **Collectionner** des personnages reconnaissables, chacun avec une vraie personnalité tirée de son mythe.
- **Composer** des équipes qui mêlent les panthéons, avec des synergies entre eux.
- **Revenir chaque jour** pour un contenu court (10 à 15 minutes), renouvelé toutes les trois semaines.
- **Payer par envie, pas par obligation** : tout le contenu se termine sans payer, l'argent accélère et habille.

**État actuel :** un prototype web jouable existe (`prototype/index.html`). Il couvre les taux, la pitié, le 50/50, la boutique simulée, la page des probabilités, la collection et un mode histoire simplifié (prologue, six chapitres, finale) où le combat se résout par comparaison de puissance. Le vrai combat tour par tour reste à construire.

## Vision et public cible

La cible est le joueur mobile de 18 à 35 ans qui connaît déjà les gachas et cherche un univers plus adulte que l'anime habituel. Le lancement vise l'Europe et l'Amérique du Nord, en français et en anglais.

| Segment | Profil | Ce qu'il cherche | Part visée des revenus |
| --- | --- | --- | --- |
| Joueur régulier | Joue 15 à 30 min par jour, ne paie pas ou très peu | Progression, récompenses quotidiennes | Faible, mais fait vivre la communauté |
| Petit payeur | Abonnement mensuel, battle pass | Rentabiliser son temps de jeu | Environ 30 % |
| Collectionneur | Paie pour chaque personnage vedette qu'il aime | Avoir tout le roster, les skins | Environ 70 % |

Les parts de revenus sont des ordres de grandeur du secteur, à confirmer avec nos propres données.

**Références de marché :** Fate/Grand Order (figures historiques et mythologiques), Honkai: Star Rail (combat au tour par tour), AFK Arena (progression idle, personnages 2D). Ostrakon reprend le tour par tour stratégique et ajoute un angle que personne n'occupe : les mythologies du monde entier dans un même jeu, sous une direction artistique grecque antique. Concurrent direct à surveiller : *Mythic Heroes: Idle RPG*.

**Plateformes :** iOS et Android au lancement, en mode portrait pour jouer d'une main.

## Univers et narration

Le Voile qui séparait les mondes des dieux s'est déchiré. Les six panthéons se retrouvent dans un même ciel, l'Axis, et chacun croit que les autres ont provoqué la catastrophe. Le joueur incarne l'Oracle, un mortel que tous les dieux peuvent entendre : c'est lui qui forme des alliances impossibles.

**Structure narrative :**

- **Histoire principale** en chapitres de 8 à 12 niveaux. Un chapitre par panthéon au lancement (6 chapitres), puis un nouveau tous les deux mois.
- **Histoires de personnage** : 3 courtes scènes par ★5 et ★4, débloquées en jouant avec lui. Elles reprennent les mythes réels (les travaux, les trahisons, les amours) et donnent envie d'obtenir le personnage.
- **Événements** : une histoire courte par bannière limitée, centrée sur le personnage vedette.

**Ton :** épique et sérieux, avec de l'humour dans les dialogues entre dieux de cultures différentes (Thor qui découvre Râ, Sun Wukong qui provoque tout le monde).

**Direction artistique :** voir la section dédiée plus bas.

**Point de vigilance :** les mythologies vivantes (hindoue, shintō, religions autochtones) sont sensibles. Le roster de lancement évite les divinités encore vénérées de façon centrale, ou les traite avec un relecteur culturel.

## Direction artistique

L'interface est grecque antique quel que soit le panthéon : marbre veiné, terre cuite, frises de méandres, lauriers, colonnes. Les boutons secondaires ont la forme de tessons de poterie (ostraka), les fiches sont des stèles de marbre, les panneaux principaux des plaques d'or gravées.

Les personnages sont des illustrations 2D au contour net et en cel-shading, avec un halo en vitrail derrière eux. Chaque panthéon garde ses costumes et ses couleurs, mais tous partagent le même cadre grec.

| Rareté | Cadre de carte |
| --- | --- |
| ★3 | Terre cuite, méandre, style figures noires |
| ★4 | Fond noir, vitrail coloré, style figures rouges |
| ★5 | Or, fresque lumineuse, coins étoilés |

**Palette :** rouge vin `#2A0C15`, terracotta `#C0663A`, ocre chaud `#D9A441`, bleu égyptien `#2F6F9F`, blanc chaux `#EFE8DA`, noir carbone `#1C1714`, or mat `#E7B54A`.

**Typographie :** capitales gravées antiques pour les titres, sans-serif moderne pour l'interface et les chiffres.

**Médaillons des panthéons :** chouette (Grèce), corbeau (Scandinavie), ankh (Égypte), nuage (Chine), soleil levant (Japon), triskèle (Celtes).

**Monnaies :** ambroisie (amphore de cristal bleu), énergie (tesson frappé d'un éclair), or (drachmes à la chouette).

Les maquettes de référence sont dans `docs/visuels/`.

## Histoire principale et montée en difficulté

L'histoire compte un prologue, six chapitres et une finale, soit 400 niveaux (50 par chapitre) pour environ 50 jours de jeu en Normal, puis les modes Difficile et Extrême. Chaque chapitre explore un panthéon, se termine sur un boss tiré de son mythe et apprend au joueur une nouvelle mécanique de combat.

**Le fil rouge :** chaque panthéon accuse un autre d'avoir déchiré le Voile. En réalité, c'est le Néant, le vide originel que toutes les mythologies décrivent (le Chaos grec, le Noun égyptien, le Ginnungagap nordique). Il se nourrit des guerres entre dieux. L'Oracle comprend la vérité au chapitre 5 et doit unir les six panthéons pour la finale.

| Étape | Panthéon | Intrigue | Boss | Mécanique apprise | Puissance recommandée |
| --- | --- | --- | --- | --- | --- |
| Prologue : La Déchirure | Grec | L'Oracle s'éveille à Delphes, le Voile se déchire, Zeus accuse Odin | Une ombre du Voile | Bases du tour par tour, ultime | 1 000 |
| 1. L'Olympe en flammes | Grec | Typhon profite du chaos pour attaquer l'Olympe | Typhon | Points d'action partagés | 3 000 |
| 2. Le Fleuve des morts | Égyptien | Apophis a avalé la barque de Râ, le soleil ne se lève plus | Apophis | Malédictions : il faut un Soigneur | 7 000 |
| 3. L'Hiver sans fin | Nordique | Le Fimbulvetr gèle Midgard, Odin croit à une attaque grecque | Fenrir | Gel : la vitesse et l'ordre des tours comptent | 13 000 |
| 4. La Révolte du ciel | Chinois | Le Roi Démon Taureau s'empare du Palais de Jade | Niu Mowang | Vagues nombreuses : il faut un Fléau | 21 000 |
| 5. La Nuit de Takamagahara | Japonais | Amaterasu s'est enfermée dans sa grotte, le monde est noir ; l'Oracle découvre le Néant | Yamata no Orochi (8 têtes) | Boss à plusieurs phases et cibles multiples | 32 000 |
| 6. Le Royaume sous la colline | Celte | Balor rouvre la route d'Avalon au Néant | Balor | Ennemis qui ressuscitent : finir vite | 46 000 |
| Finale : Le Crépuscule de tous | Tous | Les six panthéons s'unissent contre le Néant | Le Néant (3 formes) | Toutes, avec bonus de synergie mixte | 62 000 |

**Comment la difficulté monte :**

- **Entre chapitres :** la puissance recommandée double environ tous les deux chapitres. La courbe reste douce au début pour garder les nouveaux joueurs, puis passe légèrement au-dessus de ce qu'un joueur gratuit atteint naturellement.
- **Dans un chapitre :** la difficulté suit des dents de scie. Elle monte jusqu'au boss, puis redescend au niveau suivant pour laisser respirer.
- **Les murs :** à partir du chapitre 3, le boss demande 4 à 7 % de puissance de plus que la moyenne (×1,06 dans le prototype). Le joueur le passe en 2 ou 3 jours de jeu, en changeant de stratégie, ou en invoquant. Un mur ne doit jamais demander plus d'une semaine sans payer.
- **Modes Difficile et Extrême :** une fois la Finale vaincue, toute l'histoire se rejoue en Difficile (puissance conseillée ×2,5, butin ×1,6), puis, une fois la Finale vaincue en Difficile, en Extrême (puissance ×5, butin ×2,4). Les étoiles se gagnent à nouveau dans chaque mode. La Finale en Extrême demande une équipe presque au maximum (héros Divins niveau 200) : c'est l'objectif de fin de jeu.

**Équilibrage (simulation d'un joueur gratuit, 20 combats d'histoire par jour, 3 récoltes du butin) :**

| Repère | Jour moyen |
| --- | --- |
| Prologue, chapitres 1, 2 et 3 finis | 3, 5, 8, 10 |
| Chapitres 4, 5 et 6 finis | 16, 26, 41 |
| Finale en Normal | 51 |
| Finale en Difficile | 94 |
| Finale en Extrême | 168 |

- Le combat se gagne à coup sûr dès 80 % de la puissance conseillée avec une équipe équilibrée (Gardien, Soigneur, Attaquant, Fléau), mais une équipe sans défense perd encore à 90 %. La composition compte autant que les niveaux.
- L'or et l'ichor freinent la montée des niveaux au quotidien ; les doublons d'invocation fixent le plafond (rang). En fin de jeu, un joueur avisé investit sur les héros dont il a le plus d'exemplaires.
- Le butin d'attente donne peu d'ambroisie et d'éclats (environ 75 ambroisie et 30 éclats par jour au début, le double en fin d'histoire) : avant ce réglage, il en donnait plus de 1 000 par jour en fin d'histoire.
- **À trancher :** un joueur gratuit gagne encore environ 15 000 ambroisie par mois (quêtes, offrande, histoire, butin), trois fois la cible de 4 800 ci-dessous. Les quêtes du jour à elles seules en donnent plus de 5 000.
- **Après la finale :** un nouveau chapitre tous les deux mois, au rythme d'une nouvelle mythologie (aztèque, maya, mythes slaves, mythes mandéens et babyloniens…).

L'écart d'environ 5 % entre la courbe recommandée et la courbe du joueur gratuit crée les murs : assez pour pousser à progresser ou à invoquer, pas assez pour bloquer un joueur patient.

## Personnages et roster

Le jeu sort avec 24 personnages (6 ★5, 8 ★4, 10 ★3), soit 4 par panthéon, puis en ajoute 2 à 3 par cycle de 3 semaines. Chaque personnage a un panthéon (sa faction) et un rôle (sa fonction en combat).

**Les cinq rôles :**

- **Attaquant** : gros dégâts sur une cible.
- **Fléau** : dégâts sur plusieurs ennemis ou dans la durée.
- **Gardien** : encaisse, protège, provoque.
- **Soigneur** : rend des points de vie, retire les effets négatifs.
- **Oracle** : renforce les alliés, affaiblit les ennemis, accélère les tours.

| Personnage | Rareté | Panthéon | Rôle | Idée de compétence ultime |
| --- | --- | --- | --- | --- |
| Zeus | ★5 | Grec | Fléau | La foudre frappe tous les ennemis, plus fort sur ceux qui sont paralysés |
| Odin | ★5 | Nordique | Oracle | Sacrifie des PV pour révéler les faiblesses et donner un tour d'avance à l'équipe |
| Râ | ★5 | Égyptien | Attaquant | Rayon solaire qui ignore une partie de la défense, plus fort de jour en jeu |
| Sun Wukong | ★5 | Chinois | Attaquant | Crée des clones qui rejouent ses attaques |
| Amaterasu | ★5 | Japonais | Soigneur | Lumière qui soigne et ressuscite un allié une fois par combat |
| Arthur | ★5 | Celte | Gardien | Bouclier sur toute l'équipe, Excalibur renvoie les dégâts |
| Athéna | ★4 | Grec | Gardien | Égide : protège l'allié le plus faible |
| Artémis | ★4 | Grec | Attaquant | Tir qui achève les ennemis sous 30 % de PV |
| Thor | ★4 | Nordique | Attaquant | Coup de marteau qui étourdit |
| Freyja | ★4 | Nordique | Soigneur | Soin de groupe et bonus d'attaque |
| Anubis | ★4 | Égyptien | Fléau | Malédiction qui empêche les soins ennemis |
| Bastet | ★4 | Égyptien | Oracle | Accélère l'allié le plus rapide |
| Susanoo | ★4 | Japonais | Fléau | Tempête qui frappe tous les ennemis plusieurs fois |
| Morgane | ★4 | Celte | Oracle | Vole un effet positif à un ennemi |

Les 10 personnages ★3 (Hoplite, Archer crétois, Valkyrie, Berserker, Scribe de Thot, Prêtresse d'Isis, Moine de Shaolin, Ashigaru, Druide, Barde) couvrent tous les rôles. Ils permettent de jouer l'histoire sans avoir de chance aux tirages.

**Synergies de panthéon :** 2 personnages du même panthéon donnent un petit bonus (ex. Grecs : +10 % de dégâts critiques), 3 donnent un bonus fort. Une équipe mixte reste viable grâce aux bonus de rôles. Cela pousse à vouloir plusieurs personnages d'un même panthéon sans bloquer les autres compositions.

## Boucle de jeu et combat

Une session type dure 10 à 15 minutes : récupérer les récompenses, finir les missions du jour, avancer d'un ou deux niveaux d'histoire, puis invoquer si l'ambroisie le permet.

Le joueur gagne de l'ambroisie en jouant ; l'achat ne fait qu'accélérer l'accès à l'invocation.

**Combat :** tour par tour, équipe de 4 personnages contre des vagues d'ennemis. L'ordre des tours dépend de la vitesse de chaque personnage, affiché en haut de l'écran.

- Chaque personnage a 3 compétences : une attaque de base, une compétence avec temps de recharge, une ultime qui se charge en combattant.
- Les compétences d'équipe génèrent des points d'action partagés (5 au maximum), à répartir entre les personnages : c'est là que se joue la stratégie.
- Un mode automatique et une vitesse ×2 sont débloqués après le premier passage d'un niveau, pour rejouer sans effort.
- Un combat dure 1 à 3 minutes. Il se joue d'une main, en mode portrait.

**Modes de jeu au lancement :**

1. **Histoire** : les chapitres de l'Axis, 3 étoiles par niveau selon les objectifs remplis.
2. **Épreuves quotidiennes** : niveaux courts qui donnent l'or, l'XP et les matériaux d'éveil, avec une énergie limitée (160 par jour).
3. **Tour des Titans** : 100 étages de difficulté croissante, remise à zéro partielle tous les mois avec des récompenses en ambroisie.
4. **Arène** : combat asynchrone contre les équipes d'autres joueurs, classement hebdomadaire.

## Progression des personnages et du compte

Un personnage progresse sur quatre axes. Chacun consomme une ressource différente, pour que le joueur ait toujours quelque chose à améliorer.

| Axe | Plafond | Ressource | Comment l'obtenir |
| --- | --- | --- | --- |
| Niveau | 80, par paliers de 20 | XP et or | Épreuves quotidiennes, histoire |
| Ascension | 4 paliers, débloquent les niveaux 40, 60, 80 | Matériaux de panthéon | Épreuves quotidiennes, un panthéon par jour de la semaine |
| Compétences | Niveau 10 par compétence | Parchemins et or | Événements, Tour des Titans |
| Éveil | E1 à E6 | Doublons du personnage | Invocation uniquement |

**Reliques :** chaque personnage porte 2 reliques (armes et talismans mythiques) qui ajoutent des statistiques. Elles se gagnent en jouant et ne sont jamais vendues contre de l'argent réel.

**Éveil :** E1 et E2 donnent des bonus utiles, E6 transforme l'ultime. Un joueur gratuit peut atteindre E1 ou E2 sur un ★5 en un an ; E6 est réservé aux gros payeurs. L'équilibrage doit garantir qu'un ★5 E0 bien monté termine tout le contenu.

**Doublons au-delà de E6 :** convertis en éclats d'étoile, une monnaie qui achète des personnages ★4 au choix et des skins.

**Niveau de compte :** de 1 à 60, gagné en dépensant de l'énergie. Il débloque les modes de jeu (Arène au niveau 15, Tour au niveau 20) et augmente la difficulté et les récompenses du monde.

## Système de gacha : taux, pitié, bannières

Un tirage coûte 160 ambroisie. Un joueur obtient en moyenne un ★5 tous les 62 tirages, soit un taux réel d'environ 1,6 %, et jamais plus de 90 tirages d'attente. Ces règles sont celles du prototype.

| Rareté | Taux de base | Garantie |
| --- | --- | --- |
| ★5 | 0,6 % | Au plus tard au 90e tirage, chance augmentée de 6 points par tirage dès le 74e |
| ★4 | 5,1 % | Au moins un ★4 tous les 10 tirages |
| ★3 | 94,3 % | Aucune |

La quasi-totalité des ★5 tombent entre le 74e et le 82e tirage : le joueur sait à peu près quand il l'aura, ce qui l'encourage à économiser pour une bannière. À l'écran, ce compteur s'appelle « Faveur des dieux ».

**Le 50/50 :** sur une bannière limitée, un ★5 sur deux est le personnage vedette. Si le joueur obtient un autre ★5, le suivant est garanti vedette. Au pire, il faut donc 180 tirages pour obtenir le personnage voulu.

**Les bannières :**

| Bannière | Durée | Contenu | Rôle économique |
| --- | --- | --- | --- |
| Débutant | Jusqu'à 50 tirages | ★5 standard garanti au 50e tirage, tirages à −20 % | Accrocher le joueur dès la première semaine |
| Standard | Permanente | Les 6 ★5 de base | Objectif à long terme, aucune pression |
| Limitée | 3 semaines | 1 ★5 vedette, 3 ★4 à taux augmenté | Principale source de revenus |
| Retour | 2 semaines, 2 fois par an | 2 anciens ★5 limités au choix | Seconde chance, pic de revenus |

Le compteur de pitié et la garantie du 50/50 sont conservés d'une bannière limitée à la suivante. Les tirages Standard ont leur propre compteur.

## Économie et monétisation

Un joueur gratuit gagne environ 4 800 ambroisie par mois, soit 30 tirages : assez pour un ★5 tous les deux à trois mois et un personnage vedette garanti tous les six mois au pire. Ces chiffres sont des cibles d'équilibrage à valider en test.

**Monnaies :**

- **Ambroisie** (premium) : s'achète ou se gagne, sert aux tirages et aux skins.
- **Or** (courante) : se gagne, sert aux niveaux et aux compétences.
- **Énergie** : 160 par jour, sert aux épreuves et à l'entraînement.
- **Éclats d'étoile** : viennent des doublons, achètent des ★4 au choix et des skins anciens.

**Gains gratuits mensuels visés :** missions quotidiennes 1 800, événements 2 000, Tour des Titans 600, Arène 400.

**Offres en argent réel (boutique « Agora ») :**

| Offre | Prix | Contenu | Coût par tirage |
| --- | --- | --- | --- |
| Offrande lunaire (abonnement 30 jours) | 4,99 € | 300 ambroisie tout de suite, puis 90 par jour | 0,27 € |
| Pack de bienvenue (une fois) | 4,99 € | 680 ambroisie et un ★4 au choix | 1,17 € |
| Pass Odyssée (6 semaines) | 9,99 € | 680 ambroisie, 5 tickets d'invocation, matériaux, un skin | environ 1 € |
| Packs de 60 à 6 480 ambroisie | 0,99 € à 99,99 € | Ambroisie, bonus doublé au premier achat de chaque palier | 2,64 € à 1,98 € |
| Skin de personnage | 9,99 € à 19,99 € | Apparence et animations, sans bonus de statistiques | sans objet |

Paliers de packs : 0,99 € → 60, 4,99 € → 300, 14,99 € → 980, 29,99 € → 1 980, 49,99 € → 3 280, 99,99 € → 6 480.

L'abonnement et le passe sont les offres les plus rentables pour le joueur : ce sont elles qui transforment un joueur gratuit en payeur. Les gros packs servent aux collectionneurs qui veulent un personnage vedette rapidement.

**Règles qu'on s'impose :**

- Aucun contenu bloqué derrière un paiement ; l'histoire se termine avec des ★3 et ★4.
- Pas de reliques ni de statistiques vendues contre de l'argent réel.
- Récompenses d'Arène cosmétiques, pour limiter l'avantage des gros payeurs face aux autres joueurs.
- Prix affichés en euros à côté de l'ambroisie dans la boutique, pour que le joueur sache ce qu'il dépense.

## Live ops et calendrier de contenu

Le jeu vit par cycles de 3 semaines, chacun porté par une bannière limitée et un événement sur le même personnage.

| Rythme | Contenu |
| --- | --- |
| Toutes les 3 semaines | Nouvelle bannière limitée (1 ★5, 3 ★4), événement d'histoire de 7 à 10 jours, boutique d'événement |
| Toutes les 6 semaines | Nouveau Pass Odyssée, nouveaux skins |
| Tous les 2 mois | Nouveau chapitre d'histoire, nouveau panthéon ou nouvelle région |
| Tous les mois | Remise à zéro partielle de la Tour des Titans |
| Toutes les semaines | Classement d'Arène, défis hebdomadaires |
| 2 fois par an | Bannière de retour, anniversaire avec 10 tirages offerts |

Pour tenir ce rythme, il faut produire environ 1 ★5 et 3 ★4 toutes les 3 semaines, avec illustrations, animations et histoires. C'est le principal coût récurrent du jeu.

**Avant le lancement :** 3 mois de contenu doivent être prêts (4 bannières, 4 événements), pour ne pas être à court si la production prend du retard.

## Conformité légale et éthique

Les probabilités affichées, la pitié et un contrôle des dépenses sont prévus dès le départ : c'est obligatoire sur plusieurs marchés et c'est un argument de confiance. Ce qui suit est à faire valider par un juriste avant le lancement.

- **Stores :** Apple et Google imposent d'afficher les probabilités de chaque tirage avant l'achat. La page des taux du prototype répond à cette exigence.
- **Belgique :** les loot boxes payantes y sont considérées comme des jeux de hasard. Les tirages payants doivent être désactivés dans ce pays, ou le jeu n'y sort pas.
- **Pays-Bas, Royaume-Uni, Union européenne :** les règles se durcissent, notamment sur les mineurs. À suivre avant chaque grande mise à jour.
- **Chine, Corée du Sud, Japon :** règles spécifiques (publication obligatoire des taux, limites de dépenses). Ces marchés ne sont pas prévus au lancement.
- **Classification :** PEGI 12 visé, avec la mention des achats intégrés et des éléments aléatoires payants.
- **Protection des joueurs :** plafond de dépenses mensuel réglable par le joueur, rappel après une grosse dépense, et limite par défaut pour les comptes de moins de 18 ans.
- **Données personnelles :** RGPD, consentement aux traceurs publicitaires, demande ATT sur iOS.
- **Mythologies :** relecture culturelle des personnages issus de religions encore pratiquées.
- **Marque :** un jeu de cartes de 2004 s'appelle déjà Ostrakon. Recherche de marque (INPI, EUIPO, USPTO) à faire avant tout dépôt.

## Technique, production et budget

Le jeu se développe sous Unity, avec un serveur qui décide de tous les tirages et de toutes les monnaies. Le client n'est jamais cru sur parole, pour empêcher la triche.

**Pile technique proposée :**

- **Client :** Unity (C#), mode portrait, cible des téléphones de 4 ans d'âge.
- **Serveur :** un service géré (PlayFab, Nakama ou Firebase avec fonctions cloud). Il stocke le compte, calcule les tirages, valide les achats auprès d'Apple et Google.
- **Achats :** Unity IAP, vérification des reçus côté serveur.
- **Mesure :** un outil d'analytique (GameAnalytics ou Firebase) pour suivre rétention et dépenses, et un outil de test A/B pour les prix.

**Équipe minimale pour un premier lancement :**

| Rôle | Nombre | Mission |
| --- | --- | --- |
| Game designer / producteur | 1 | Systèmes, équilibrage, planning |
| Développeur Unity | 2 | Client, combat, interface |
| Développeur serveur | 1 | Comptes, tirages, achats |
| Illustrateur personnages | 2 (souvent en prestation) | Environ 1 ★5 et 3 ★4 par cycle |
| Artiste 2D / UI et animation | 1 | Interface, effets, animations de combat |
| Scénariste | 1 à mi-temps | Histoire principale et événements |

**Ordre de grandeur du budget :** 300 000 à 800 000 € pour atteindre un lancement soigné en 12 à 18 mois, selon les salaires et la part sous-traitée. L'illustration est le poste le plus lourd : compter 1 500 à 4 000 € par personnage ★5 (illustration et variantes). Ce sont des estimations approximatives, à chiffrer avec de vrais devis.

## KPI et jalons

Le jeu ne passe au lancement mondial que si le lancement test atteint ses cibles de rétention. Les cibles ci-dessous sont des ordres de grandeur du secteur, approximatifs, à ajuster avec nos propres mesures.

| Indicateur | Cible | Ce qu'il dit |
| --- | --- | --- |
| Rétention J1 | 40 % ou plus | La première session accroche |
| Rétention J7 | 15 % ou plus | La boucle quotidienne fonctionne |
| Rétention J30 | 6 % ou plus | Le jeu tient sur la durée |
| Part de joueurs payants | 3 à 5 % | L'offre d'entrée (abonnement, bienvenue) convainc |
| Revenu par joueur actif et par jour | 0,30 à 0,60 € | La monétisation globale |
| Sessions par jour | 3, de 10 à 15 minutes | Le rythme de jeu est le bon |

**Jalons :**

1. **Prototype de combat** : valider que le tour par tour à points d'action partagés est amusant.
2. **Tranche verticale** : prologue et chapitre 1 complets, avec l'art final, testés sur un petit groupe.
3. **Lancement test** : un ou deux pays, pour mesurer la rétention et les dépenses.
4. **Lancement mondial** : Europe et Amérique du Nord.

Si une validation échoue, on corrige avant de dépenser plus : rejouer le prototype de combat, refaire le chapitre 1, ou retravailler l'accroche et les prix pendant le lancement test.

## Questions ouvertes

- [x] Domaine public ou licence connue ? Domaine public retenu.
- [x] Direction artistique ? Grèce antique et personnages 2D, voir `docs/visuels/`.
- [x] Nom du jeu ? Ostrakon (recherche de marque à faire).
- [ ] Quel budget et quelle équipe sont réellement disponibles ?
- [ ] Tour par tour confirmé, ou test d'un combat en temps réel ?
- [ ] Quels marchés au lancement : France seule pour un test, ou Europe et Amérique du Nord ?
- [ ] Quel juriste valide la conformité (loot boxes, mineurs, RGPD) ?
