# 001 — La version dans « Mon compte »

| | |
|---|---|
| Type | `ajustement` |
| Route | Accueil → Salle de réunion → Studio → Bureau d'études → Atelier → Labo → Relecture → Quai |
| Branche | `need/001-account-version` |
| Statut | en cours (Bureau d'études) |

## Le besoin, tel que dit

> Vas y lance le /need pour la version dans Mon compte

Le point choisi, dans la liste proposée juste avant :

> Afficher le numéro de version dans « Mon compte », pour voir si un
> téléphone a la dernière.

## Accueil

Montrer dans « Mon compte » quelle version de Kettle tourne sur l'appareil,
pour que le responsable — et un utilisateur qu'il dépanne — sache d'un coup
d'œil si la dernière mise en ligne est arrivée : Kettle est une PWA, et une
nouvelle version n'arrive qu'après « Maintenant » (retour du 12 décembre :
les corrections semblaient absentes, le téléphone gardait l'ancienne).

Type : `ajustement` — un écran existant change un peu. Route : Salle de
réunion → Studio (ce qu'on voit change) → Atelier → Labo → Relecture → Quai.

## Salle de réunion

### Le problème

Une correction est mise en ligne, et sur un téléphone « les corrections
semblaient absentes, le téléphone gardait l'ancienne » (retour du
12 décembre). Rien à l'écran ne permet de savoir quelle version tourne :
on ne peut pas dire si la correction est fausse ou si elle n'est pas
encore arrivée. Le besoin, dit tel quel : « voir si un téléphone a la
dernière ».

Ce qui existe déjà : rien. `package.json` porte `1.0.0` depuis toujours,
la maquette ne montre aucune version dans « Mon compte », et aucune
valeur n'est injectée au build (`vite.config.ts`).

Ce que le code dit, et qui corrige le cadrage de l'Accueil : une nouvelle
version **n'attend pas** « Maintenant ». `useAppUpdate` vérifie chaque
minute et au retour sur l'onglet, et `decideUpdate` recharge seul, sans
rien demander, quand rien n'est en attente et que l'écran est au premier
plan. Le bandeau ne paraît qu'avec une frappe non enregistrée ; pendant
une séance guidée, la version attend **sans rien dire** la fin de la
séance.

La ligne de version dit **si** la dernière mise en ligne est arrivée, pas
**pourquoi** elle ne l'est pas : elle ne distingue ni le bandeau, ni
l'attente d'une séance, ni un rechargement manqué. Ce « pourquoi » reste
hors de ce besoin (voir « Suivi », plus bas).

### Pour qui

- Le responsable, d'abord : il compare ce que dit l'appareil avec la
  dernière mise en ligne, dans Vercel.
- Le client et le coach qu'il dépanne, au téléphone, application
  installée : ils **dictent** la ligne, ou en font une capture. La date
  se dicte ; l'identifiant sert à la capture.
- Les deux espaces : « Mon compte » est un seul écran (`Account.tsx`),
  la ligne y vient pour les deux, sous le même libellé. Téléphone
  d'abord ; grand écran aussi, sans traitement particulier.

### Route

**Elle doit passer par le Bureau d'études.** Ce que l'écran montre est un
`ajustement`, mais le besoin touche la chaîne de construction : une valeur
injectée au build (`vite.config.ts`, les variables que Vercel fournit au
build), et une façon pour le banc de lancer `vite` avec une valeur connue,
et une fois sans valeur (critère 4). Ni le Studio ni l'Atelier ne doivent
décider seuls de ces deux points. Route proposée : Salle de réunion →
Studio → Bureau d'études → Atelier → Labo → Relecture → Quai.

### Critères d'acceptation

1. **Libellé et valeur.** En bas de « Mon compte », côté client comme côté
   coach, une ligne porte le libellé « Version », le même dans les deux
   espaces. Sa valeur commence par la date et l'heure de la mise en ligne,
   en mots (« 12 décembre à 14 h 32 ») : c'est la partie qui se dicte.
   Ensuite seulement vient l'identifiant court : les sept premiers
   caractères du commit déployé, pour la capture et pour Vercel.
2. **Une valeur figée, une seule heure.** La date est celle de la
   construction du paquet, c'est-à-dire de la mise en ligne sur Vercel,
   fixée au build et pas au chargement. Elle se dit à l'heure de Paris,
   quel que soit le fuseau de l'appareil : le client et le responsable
   lisent la même chose. Le 1er du mois se dit « 1er ».
3. **Sans l'API ni le réseau.** La ligne reste quand le résumé du compte
   est en panne (`ZoneFailure`) et quand l'appareil est hors ligne.
4. **Sans identifiant de déploiement**, c'est-à-dire en local, la ligne
   dit « version locale », sans date ni identifiant. C'est le seul cas où
   la ligne ne porte pas une valeur posée.
5. **Discrète et lisible.** La ligne vient après « Supprimer mon compte »
   dans l'ordre du document. Elle prend le jeton `fg.muted`, le même que
   l'adresse sous le nom. Elle a un seul nom accessible : libellé, date
   et identifiant, dans cet ordre, en une seule chaîne. Le Studio fixe la
   ponctuation. La ligne ne déborde pas à 320 px.

### Ce que le banc lira

Suites `verify_account` et `verify_a11y`. Hors du critère 4, le banc
pose toujours une valeur connue : un identifiant fixe et un instant
fixe, que le Bureau d'études choisit.

1. « Mon compte du client montre la ligne « Version » avec la date et
   l'identifiant posés » ; la même chose pour « Mon compte du coach », au
   même libellé. Sabotages : le libellé changé côté coach seul ;
   l'identifiant tronqué à six caractères ; l'identifiant placé avant la
   date.
2. « Deux chargements de Mon compte, l'horloge avancée d'une heure entre
   les deux, montrent la même ligne ». Sabotage : la date lue à
   `Date.now()` au rendu. « Un appareil réglé sur New York
   (`timezoneId`) montre la même heure qu'un appareil à Paris ».
   Sabotage : le fuseau retiré de la mise en forme.
3. « Le résumé du compte en panne, la ligne reste à l'écran » ; « hors
   ligne, la ligne reste à l'écran ». Sabotage : la ligne rangée sous la
   condition `data &&`.
4. « Lancé sans identifiant de déploiement, la ligne dit « version
   locale », sans chiffre ni identifiant ». Sabotage : le repli retiré.
5. Quatre assertions, chacune avec son sabotage :
   - « La ligne vient après « Supprimer mon compte » ». Sabotage : la
     ligne montée au-dessus de « Se déconnecter ».
   - « Sa couleur est celle de l'adresse sous le nom ». Sabotage : le
     jeton `fg` à la place de `fg.muted`.
   - « Son nom accessible est la chaîne entière, libellé, date et
     identifiant ». Sabotage : l'identifiant passé en `aria-hidden`.
   - Dans `verify_a11y` : « à 320 px, Mon compte n'a aucun débordement
     horizontal ». Sabotage : une largeur minimale de 360 px sur la ligne.

Côté Vitest, la mise en forme est de la logique pure, dans `domain/`.
Quatre cas :

- l'instant `2026-12-12T13:32Z` se dit « 12 décembre à 14 h 32 » ;
- un instant d'été (`2026-07-01T12:05Z`) se dit « 1er juillet à 14 h 05 » ;
- un instant proche de minuit (`2026-12-12T23:30Z`) se dit « 13 décembre
  à 0 h 30 » ;
- les mêmes cas, avec le fuseau du processus posé sur New York, donnent
  les mêmes chaînes.

**Le rejeu.** Les nouvelles assertions se rejouent contre tous les cas
existants de leurs suites, dans le même commit
(`npm run sabotage -- account`, `npm run sabotage -- a11y`). Un cas plus
ancien qui les fait tomber doit le dire. On lance `npm run sabotage:check`
avant chaque commit.

### Hors périmètre

- **Le mécanisme de mise à jour** (`useAppUpdate`, `decideUpdate`, le
  bandeau) : ce besoin montre la version, il ne change pas la façon dont
  elle arrive.
- **Dire pourquoi une version n'est pas arrivée**, par exemple le
  bandeau ou une séance en cours : la ligne ne le sait pas.
- **Un bouton « Rechercher une mise à jour »** ou un état « à jour » :
  l'application ne sait pas ce qui est en ligne sans le demander, et elle
  le demande déjà chaque minute.
- **Signaler une préversion** (Vercel, depuis `develop` ou une branche) :
  une préversion montre sa date et son identifiant comme la production,
  rien de plus.
- **La version de l'API** : c'est un autre dépôt et un autre déploiement,
  et l'API ne bouge pas.
- **Un numéro tenu à la main** (`1.0.0` → `1.1.0`) : personne ne le
  tiendrait, et il mentirait au premier oubli.
- **L'année dans la date** : une version vieille d'un an ne se confond
  avec aucune autre.
- **Une page « Nouveautés », copier la version, épeler l'identifiant** :
  une capture ou la date dictée suffisent.

### Suivi

Le retour du 12 décembre n'est plus une question de ce besoin : c'est au
responsable de le suivre. À la prochaine mise en ligne, il regarde la
ligne. Si la version ne s'installe toujours pas, alors qu'aucune séance
ni aucune frappe n'est en cours, on ouvre un besoin sur `useAppUpdate`.
Le Manager le porte au journal.

Au Studio : la ligne entre dans la maquette (`docs/maquette.html`),
cadres « Compte d'un client » et « Compte d'un coach ».

### Questions ouvertes

- L'heure de Paris plutôt que celle de l'appareil ? Recommandation :
  Paris. Le client et le responsable doivent lire la même chaîne, et
  tous deux sont en France.
- Garder l'identifiant du commit sur la ligne ? Recommandation : oui,
  en second et en petit. La date suffit à la voix, mais seul
  l'identifiant se retrouve tel quel dans Vercel.
- Ajouter le Bureau d'études à la route ? Recommandation : oui (voir
  « Route »).

### Les voix

Les remarques de chaque voix, et ce que Produit en a fait.

**Voix du client**

1. Un identifiant hexadécimal se dicte mal : intégré. La date vient en
   premier, en mots, et c'est elle qui se dicte (critère 1). La question
   « date et identifiant » est tranchée sur ce critère.
2. La ligne est introuvable sans libellé : intégré. Le libellé est
   « Version », le même dans les deux espaces.
   - Écarté : remonter la ligne. C'est un outil de dépannage, pas un
     réglage de tous les jours, et « tout en bas, la ligne Version » se
     dit en une phrase.
   - Écarté : « Version de Kettle ». On est déjà dans Kettle, et la
     ligne doit tenir à 320 px avec sa valeur.
3. Le lecteur d'écran et la lecture « d'un tenant » : intégré, avec un
   seul nom accessible et une assertion pour le lire (critère 5).
   - Écarté : épeler l'identifiant pour le lecteur d'écran. La date qui
     le précède suffit à dépanner, et un lecteur d'écran épelle de
     lui-même une chaîne qu'il ne connaît pas.
4. La ligne ne distingue pas les cas : intégré. La promesse est retirée
   (« Le problème », « Hors périmètre »), et le retour du 12 décembre
   passe au suivi du responsable.
5. Critères non vérifiables : intégré. La date est celle du build, qui
   est la mise en ligne ; l'heure est celle de Paris ; le contraste est
   le jeton `fg.muted`, lu par une assertion ; la préversion est tranchée
   avant le Studio, hors périmètre.

**Garde-fou**

1. Le fuseau horaire : intégré, au critère 2, avec une assertion
   `timezoneId` et un cas Vitest en fuseau de New York.
2. La « version locale » : intégré. Elle n'a ni date ni identifiant, et
   hors de ce cas le banc pose toujours une valeur connue.
3. Le critère 5 lu en partie : intégré. Chaque lecture a son sabotage,
   y compris celle de `verify_a11y`.
4. Le rejeu des cas et `sabotage:check` : intégré, avec une ligne dans
   « Ce que le banc lira ».
5. Le périmètre qui gonfle : intégré. La préversion passe hors
   périmètre. Le passage par la chaîne de construction est dit, avec la
   route par le Bureau d'études. Le 12 décembre quitte les questions
   ouvertes pour le suivi.

## Studio

Les deux variantes, ce que chacune choisit, la recommandation, et la variante
retenue.

Captures : `maquette-a-telephone.png`, `maquette-a-grand.png`,
`maquette-b-telephone.png`, `maquette-b-grand.png` (pages `maquette-a.html`
et `maquette-b.html`, avec la « version locale » et un cadre à 320 px).
Dans les deux, la ligne vient après « Supprimer mon compte », en `fg.muted`,
sans bordure d'action : ce n'est pas une ligne qui mène quelque part.

**A — une note de pied de page.** Une seule ligne de texte, centrée, 13 px,
sans carte : « Version · 12 décembre à 14 h 32 · 3f9a1c2 ». Un seul nom
accessible, tel quel, avec le point médian pour ponctuation. À 320 px elle
passe sur deux lignes, l'identifiant seul sur la seconde ; en local :
« Version locale ».

**B — une ligne de carte.** Le libellé « Version » à gauche, la valeur à
droite sur deux lignes : la date en 15 px, l'identifiant dessous en 12 px
à chasse fixe. Même forme que « Clients suivis » ou « Coach depuis », donc
l'écran garde un seul vocabulaire de lignes. Nom accessible : « Version,
12 décembre à 14 h 32, 3f9a1c2 ». En local : « Version » à gauche,
« locale » à droite.

**Recommandation : B.** La ligne se retrouve sans la chercher (un libellé
à une place fixe, comme les autres), la date se lit d'un coup et se dicte
sans l'identifiant, qui reste en dessous pour la capture. À 320 px la
valeur tient sans casser au milieu d'une chaîne, ce que A fait. A est plus
discret et plus léger à écrire ; son défaut est qu'un texte de pied de page
ne se repère pas quand on dépanne quelqu'un au téléphone.

Variante retenue : à choisir par le responsable.

## Bureau d'études

Le plan : les fichiers, l'API, les migrations, les tests, les risques.
`RISQUE: oui` ou `RISQUE: non`.

## Atelier

Les fichiers touchés, les commits, et ce qui n'a pas suivi le plan.

## Labo

Les assertions, les sabotages, attendus / inattendus, le banc.

## Relecture

Chaque remarque, son fichier, sa ligne, **à corriger** ou **à discuter**.
Le verdict.

## Quai

La demande de fusion, la CI, la préversion, et le résumé final.

## Validations

| Date | Pièce | Décision | Les mots du responsable |
|---|---|---|---|
| 2026-12-12 | Salle de réunion | fiche validée | « Valider » |
| 2026-12-12 | Salle de réunion | l'heure de Paris pour tout le monde | « Paris » |
| 2026-12-12 | Salle de réunion | l'identifiant court gardé, après la date | « Oui, en second » |
| 2026-12-12 | Salle de réunion | le Bureau d'études entre dans la route | « Oui » |
| 2026-12-12 | Studio | variante A retenue : note de pied de page centrée | « On part sur la variante À » |

## Consommation

| Pièce | Agent | Modèle | Jetons | Durée |
|---|---|---|---|---|
| Salle de réunion | `product` (fiche) | Opus | 61 005 | 1 min 37 s |
| Salle de réunion | `guardian` | Sonnet | 27 027 | 36 s |
| Salle de réunion | `client-voice` | Sonnet | 24 980 | 15 s |
| Salle de réunion | `product` (synthèse) | Opus | 79 091 | 1 min 57 s |
| Studio | `designer` | Sonnet | 48 672 | 50 s |

## Journal

- 2026-12-12 · Accueil · dossier ouvert, type `ajustement`, branche `need/001-account-version`.
- 2026-12-12 · Salle de réunion · fiche, premier tour : cinq critères, cinq questions ouvertes ; le cadrage « n'arrive qu'après Maintenant » corrigé d'après le code.
- 2026-12-12 · Salle de réunion · fiche, relue par `guardian` et `client-voice`, synthèse par `product` ; Bureau d'études proposé dans la route.
- 2026-12-12 · Suivi · retour du 12 décembre (corrections absentes du téléphone) : la cause reste inexpliquée, la mise à jour se recharge seule hors frappe non enregistrée et hors séance guidée. À regarder à la prochaine mise en ligne avec la ligne de version ; besoin à part sur `useAppUpdate` si elle ne s'installe toujours pas.
- 2026-12-12 · Salle de réunion · fiche validée ; Paris, identifiant en second, Bureau d'études ajouté à la route.
- 2026-12-12 · Studio · deux variantes (A : note de pied de page ; B : ligne de carte), captures téléphone et grand écran ; B recommandée.
- 2026-12-12 · Studio · variante A retenue par le responsable (note de pied de page).
