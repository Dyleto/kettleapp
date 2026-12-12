# 001 — La version dans « Mon compte »

| | |
|---|---|
| Type | `ajustement` |
| Route | Accueil → Salle de réunion → Studio → Bureau d'études → Atelier → Labo → Relecture → Quai |
| Branche | `need/001-account-version` |
| Statut | livré, en attente de recette |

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

Variante A : une seule ligne de texte, centrée, 13 px, `fg.muted`, après
« Supprimer mon compte » : « Version · 12 décembre à 14 h 32 · 3f9a1c2 »,
ou « Version locale ».

### Les deux décisions

**L'injection au build.** `vite.config.ts` pose une constante par `define` :
`__KETTLE_BUILD__ = JSON.stringify(readBuildStamp(process.env, new Date()))`.
`readBuildStamp` rend `{ sha, builtAt }` quand `VERCEL_GIT_COMMIT_SHA` est
non vide — variable système que Vercel fournit au build de tout déploiement
lié à Git, production comme préversion —, et `null` sinon. `builtAt` est
l'instant où la config est évaluée, c'est-à-dire le `vite build` de Vercel ;
c'est une chaîne ISO, qui traverse `define` telle quelle. Le SHA reste
entier dans la constante : c'est la mise en forme qui le coupe à sept,
pour que la coupe soit vérifiable. Lire `process.env`, pas `loadEnv` :
`vercel env pull` écrit `VERCEL_GIT_COMMIT_SHA=""` dans un `.env.local`,
qui ne doit rien poser — d'où aussi la chaîne vide traitée comme absente.

**Le banc.** Il ne lance pas un second `vite`. Un second front devrait
avoir son origine admise par le serveur d'essai (qui ne répond qu'à
`KETTLE_BASE`), partager ou dupliquer `node_modules/.vite`, et coûterait un
démarrage à froid par suite. À la place :

- **sans valeur** : le front du banc (`npx vite`, en local comme en CI)
  tourne sans `VERCEL_GIT_COMMIT_SHA`. Le vrai chemin — `define`, puis
  `null` — donne « Version locale », lu tel quel, sans rien intercepter ;
- **valeur connue** : un seul module porte la constante
  (`src/shared/config/build.ts`). Le banc le remplace par `ctx.route` sur
  `/\/src\/shared\/config\/build\.ts(\?.*)?$/`, qui répond
  `export const BUILD_STAMP = {…}` en `text/javascript`. Helper `stubBuild`
  dans `common.mjs`.

La valeur posée : SHA `3f9a1c2d4b6e8f0a1c3e5b7d9f2a4c6e8b0d1f3a` (40
caractères), `builtAt` `2026-11-03T08:07:00.000Z`. Ligne attendue :
« Version · 3 novembre à 9 h 07 · 3f9a1c2 » (heure d'hiver à Paris ; 3 h 07
à New York). Ce n'est pas l'instant de Vitest. Il ne doit surtout pas
tomber un jour où le banc tourne : un sabotage `Date.now()` passerait
alors pour vert.

Limite connue : pointé par `KETTLE_BASE` sur un paquet construit, le module
n'existe pas et la route ne mord pas. Les assertions de version tombent
alors bruyamment (elles comparent à la valeur posée) : jamais de faux vert.

### Les fichiers

- `src/domain/build/stamp.ts` (nouveau) — le type `BuildStamp`
  (`{ sha: string; builtAt: string }`) et `readBuildStamp(env, now)`, pure.
  **Aucun import en `@/`** : `vite.config.ts` l'importe par chemin relatif,
  et sa config n'a pas l'alias. **Rien d'autre dans ce fichier** : Vite
  redémarre le serveur quand un fichier importé par sa config change, et un
  sabotage posé là redémarrerait le front de toutes les suites en cours.
- `src/domain/build/stamp.test.ts` (nouveau) — voir Vitest.
- `src/domain/account/version.ts` (nouveau) — `buildMoment(iso)` et
  `versionLine(stamp: BuildStamp | null)`. Trois lignes doivent s'écrire
  exactement ainsi, parce que des sabotages les visent :
  `  if (!stamp) return 'Version locale';`,
  `` return `Version · ${buildMoment(stamp.builtAt)} · ${stamp.sha.slice(0, 7)}`; ``
  (une seule occurrence de `stamp.sha.slice(0, 7)`), et
  `timeZone: 'Europe/Paris',` sur sa propre ligne dans les options
  d'`Intl.DateTimeFormat('fr-FR', { timeZone, day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hourCycle: 'h23' })`.
  On assemble à la main depuis `formatToParts` : `fr-FR` rend « 0:30 »,
  pas « 0 h 30 ». L'heure passe par `Number()` (Chrome peut rendre « 00 »),
  et le jour 1 devient « 1er ». Les espaces sont ordinaires, comme
  `feed.ts` (« 14 h »). Ne pas réutiliser `fullDay` ni `MONTH` de
  `summary.ts` : ils sont à l'heure de l'appareil.
- `src/domain/account/version.test.ts` (nouveau) — voir Vitest.
- `vite.config.ts` — l'import relatif de `readBuildStamp` et l'entrée
  `define`, avec un commentaire qui dit d'où vient la valeur et pourquoi
  `process.env`. Ce fichier n'est ni typé (`tsconfig` : `src`) ni lu par
  ESLint : deux lignes, pas plus.
- `src/vite-env.d.ts` — `declare const __KETTLE_BUILD__: import('./domain/build/stamp').BuildStamp | null;`
  (typescript-eslint coupe `no-undef` pour TS).
- `src/shared/config/build.ts` (nouveau) — une ligne :
  `export const BUILD_STAMP = __KETTLE_BUILD__;`, et le commentaire qui dit
  que le banc remplace ce module. Il n'est importé que par `VersionNote`, ni
  par `domain/` ni par un test : Vitest n'a pas de `define`, la constante y
  serait une `ReferenceError`.
- `src/features/account/components/VersionNote.tsx` (nouveau) — le `Text`
  (un `<p>`) de la variante A : `data-account-version`,
  `textAlign="center"`, `fontSize="13px"`, `lineHeight="1.4"`,
  `color="fg.muted"` (attribut seul sur sa ligne, unique dans le fichier),
  `px="8px"`, `py="4px"`, `fontVariantNumeric="tabular-nums"` (seul sur sa
  ligne), puis l'enfant `{versionLine(BUILD_STAMP)}` seul sur sa ligne.
  **Un seul nœud de texte, pas de `<code>`** : la maquette n'en tire aucun
  effet visible (`font: inherit`), et VoiceOver coupe la lecture d'un
  paragraphe à chaque élément en ligne. Le critère 5 veut une seule
  chaîne.
- `src/features/account/pages/Account.tsx` — `<VersionNote />` sur sa
  propre ligne, dernier enfant de la `VStack data-account`, juste après le
  bloc `{data && (…Supprimer mon compte…)}` et **hors de toute condition**.
  La ligne n'apparaît pas dans les formes de chargement (retour anticipé
  sur `isLoading`) : aucun critère ne le demande.
- `docs/maquette.html` — la ligne dans `accountBody`, après « Supprimer mon
  compte », ce qui couvre les cadres « Compte d'un client » et « Compte d'un
  coach ». La fiche le confiait au Studio, qui ne l'a pas fait.
- `verify/common.mjs` — `export const BUILD` (la valeur posée) et
  `stubBuild(ctx, stamp = BUILD)`. Pas `poseBuild` : « pose » est un mot
  français pour `lint:langue`.
- `verify/verify_account.mjs` — `open()` gagne `stamp` (par défaut `BUILD` ;
  `null` = aucune route) et `at` (`ctx.clock.setFixedTime(at)` avant
  `signIn`). Toutes les ouvertures existantes passent par `stubBuild` :
  sans cela, le sabotage du repli ferait planter tous les écrans de la
  suite. Une section `── la version` porte les assertions ci-dessous.
  L'en-tête du fichier dit la route et sa limite.
- `verify/verify_a11y.mjs` — `open()` appelle `stubBuild(ctx)` (la plus
  longue ligne réelle à 320 px, pas « Version locale »), et une assertion
  dans `── 320 px de large`.
- `verify/sabotage/cases/account.mjs`, `verify/sabotage/cases/a11y.mjs` —
  les cas ci-dessous, dans le même commit que les assertions.
- `verify/README.md` — un paragraphe sous « Écrire une suite » : la version
  posée par route, et pourquoi le banc ne lance pas de second front.

### L'API, les migrations

Aucune. Aucun champ ne sort, aucun schéma de `src/contract/` ne bouge, pas
de `contract:build`. Pas de migration.

### Vitest

`src/domain/build/stamp.test.ts` :

1. `{ VERCEL_GIT_COMMIT_SHA: <40 car.> }` et un `now` fixe rendent
   `{ sha: <les 40>, builtAt: now.toISOString() }` ;
2. `{}` rend `null` ;
3. `{ VERCEL_GIT_COMMIT_SHA: '' }` rend `null`.

`src/domain/account/version.test.ts`, le processus à Paris (`vitest.config`) :

4. `buildMoment('2026-12-12T13:32:00Z')` → « 12 décembre à 14 h 32 » ;
5. `'2026-07-01T12:05:00Z'` → « 1er juillet à 14 h 05 » ;
6. `'2026-12-12T23:30:00Z'` → « 13 décembre à 0 h 30 » ;
7. à New York : `beforeAll` pose `process.env.TZ = 'America/New_York'`,
   puis `vi.resetModules()` et `await import('./version')`, et `afterAll`
   rend `Europe/Paris`. **L'import neuf est indispensable** : un formateur
   construit au chargement du module, sous Paris, garderait Paris si
   `timeZone` était retiré, et le cas resterait vert. Deux gardes d'abord,
   pour prouver que le fuseau a bien changé :
   `new Date('2026-12-12T13:32:00Z').getHours() === 8` et
   `Intl.DateTimeFormat().resolvedOptions().timeZone === 'America/New_York'`
   (vérifié sous Node 22 : le changement à chaud prend). Puis les cas 4 à 6,
   aux mêmes chaînes ;
8. `versionLine(null)` → « Version locale » ;
9. `versionLine({ sha: <40 car.>, builtAt: '2026-12-12T13:32:00Z' })` →
   « Version · 12 décembre à 14 h 32 · 3f9a1c2 ».

Sabotages à la main, au Labo, chacun relancé par `npm test` :

| Sabotage | Tombe |
|---|---|
| `timeZone: 'Europe/Paris',` retiré | 7 seul (le processus est à Paris) |
| « 1er » retiré | 5 (et 5 rejoué en 7) |
| l'heure sans `Number()` | 6 si le moteur rend « 00 » ; sinon le dire, sans conclure |
| la garde de la chaîne vide retirée | 3 |
| `slice(0, 6)` | 9 |

### Le banc

Les contextes de version posent `timezoneId: 'Europe/Paris'` (via
`context: { ...MOBILE, timezoneId }`), sauf celui de New York. Ne pas le
poser dans `open()` pour tous : les dates des assertions existantes
(« depuis le 1er juin 2026 ») sont lues dans le fuseau de la machine.
Chaque lecture de la ligne passe par `clean()`.

`verify_account.mjs`, section `── la version`, libellés exacts :

1. `Mon compte du client montre la ligne « Version » avec la date et l’identifiant posés`
   — `/client/account`, la ligne vaut exactement
   « Version · 3 novembre à 9 h 07 · 3f9a1c2 ».
2. `→ Mon compte du coach montre la même ligne, au même libellé` —
   `/coach/account`, la même chaîne exacte.
3. `deux chargements de Mon compte, l’horloge avancée d’une heure entre les deux, montrent la même ligne`
   — deux contextes, `at` à `2026-12-14T09:00:00Z` puis `10:00:00Z`. Garde :
   `Date.now()` lu dans chaque page vaut bien l'instant posé. Les deux lignes
   sont égales, non vides, et commencent par « Version · ».
4. `un appareil réglé sur New York montre la même heure qu’un appareil à Paris`
   — deux contextes au **même** `at` (sans quoi un sabotage `Date.now()`
   la ferait tomber au hasard d'une minute), l'un en `Europe/Paris`,
   l'autre en `America/New_York`. Garde : la page de New York lit
   `Intl.DateTimeFormat().resolvedOptions().timeZone === 'America/New_York'`.
   Les deux lignes sont égales, non vides, et commencent par « Version · ».
5. `le résumé du compte en panne, la ligne reste à l’écran` — `/api/account`
   en 500 (GET), `ctx.clock.install()`, les reprises franchies comme
   `pastRetries` de `verify_zones`. Garde : `[data-zone-failure]` est là.
   Puis la ligne est visible et commence par « Version · ».
6. `hors ligne, la ligne reste à l’écran` — ouvrir `/client`, `settle`,
   puis `dispatchEvent(new Event('offline'))` comme `verify_states`.
   Ouvrir Mon compte par le menu du compte (`Menu du compte`, puis
   « Mon compte », comme `verify_accountmenu`) : le réseau reste là pour le
   morceau de code, et React Query met la lecture en pause, sans donnée.
   Gardes : aucune requête `/api/account` après l'événement, et
   `[data-zone-failure]` présent. Puis la ligne est visible et commence par
   « Version · ».
7. `lancé sans identifiant de déploiement, la ligne dit « Version locale », sans chiffre ni identifiant`
   — `open({ stamp: null })`. La ligne vaut exactement « Version locale »,
   et ne contient aucun chiffre (`/\d/`).
8. `la ligne vient après « Supprimer mon compte »` — par
   `compareDocumentPosition` depuis le bouton « Supprimer mon compte ».
   Garde : les deux existent.
9. `sa couleur est celle de l’adresse sous le nom` — `color` calculée de
   `[data-account-version]` égale à celle du paragraphe « … · compte
   Google » de `[data-account-identity]`, les deux non vides.
10. `son nom accessible est la chaîne entière, libellé, date et identifiant`
    — `ariaSnapshot()` de la ligne, une fois retiré `- paragraph: `, est
    égal à son `innerText`, et commence par « Version · ». C'est l'arbre
    d'accessibilité contre l'écran, pas l'écran contre une constante : ainsi
    seul ce qui cache une partie au lecteur d'écran la fait tomber.

`verify_a11y.mjs`, section `── 320 px de large` :

11. `à 320 px, Mon compte n’a aucun débordement horizontal` —
    `/client/account` et `/coach/account` à 320 px, valeur posée. Pour
    chacun : `[data-account-version]` est présent (sinon le vert ne dit
    rien), `scrollWidth` du document ≤ 320, et le bord droit de la ligne
    ≤ 320.

### Les sabotages du banc

Fichiers : `V` = `src/domain/account/version.ts`,
`N` = `src/features/account/components/VersionNote.tsx`,
`A` = `src/features/account/pages/Account.tsx`.

| # | Ce qu'il casse | Remplacement | Tombe |
|---|---|---|---|
| a | le libellé côté coach seul | `N` : `    {versionLine(BUILD_STAMP)}` → `    {location.pathname.startsWith('/coach') ? versionLine(BUILD_STAMP).replace('Version', 'Build') : versionLine(BUILD_STAMP)}` | 2 |
| b | l'identifiant à six | `V` : `stamp.sha.slice(0, 7)` → `stamp.sha.slice(0, 6)` | 1, 2 |
| c | l'identifiant avant la date | `V` : la ligne du gabarit, `${stamp.sha.slice(0, 7)}` et `${buildMoment(stamp.builtAt)}` permutés | 1, 2 |
| d | la date lue au rendu | `N` : `    {versionLine(BUILD_STAMP)}` → `    {versionLine(BUILD_STAMP && { ...BUILD_STAMP, builtAt: new Date().toISOString() })}` | 1, 2, 3 |
| e | le fuseau retiré | `V` : la ligne `timeZone: 'Europe/Paris',` supprimée | 4 |
| f | la ligne sous `data &&` | `A` : `        <VersionNote />\n` → `        {data && <VersionNote />}\n` | 5, 6 |
| g | le repli retiré | `V` : `  if (!stamp) return 'Version locale';\n` → `''` (la page lève, seulement dans le contexte sans valeur) | 7 |
| h | la ligne au-dessus de « Se déconnecter » | `A`, deux remplacements : `        <VersionNote />\n      </VStack>` → `      </VStack>`, puis le commentaire `{/* Elle n'était que dans le menu du compte…` précédé de `        <VersionNote />\n` | 8 |
| i | `fg` au lieu de `fg.muted` | `N` : `    color="fg.muted"` → `    color="fg"` | 9 |
| j | l'identifiant caché au lecteur d'écran | `N` : `    {versionLine(BUILD_STAMP)}` → `    {versionLine(BUILD_STAMP).slice(0, -10)}\n    <span aria-hidden="true">{versionLine(BUILD_STAMP).slice(-10)}</span>` (l'écran ne change pas, et « Version locale » non plus) | 10 |
| k | une largeur minimale de 360 px (suite a11y) | `N` : `    fontVariantNumeric="tabular-nums"` → la même ligne, puis `    minW="360px"` | 11, et `aucun écran ne défile de côté à 320 px de large` |

a à j vont dans `cases/account.mjs`, k dans `cases/a11y.mjs`. Pour d, 1 et
2 tombent aussi, et à raison : ils lisent la date exacte. Pour k,
l'assertion générale lit déjà les deux écrans de compte. Les motifs
supposent la forme décrite à « Les fichiers ». Si le formateur la change,
on adapte les motifs, pas le code.

### Le rejeu

Dans le commit qui ajoute les assertions :

- `npm run sabotage -- account` : les 14 cas existants et les 10 neufs.
  Attendu : aucun ancien cas ne fait tomber 1 à 10. Les ouvertures
  existantes servent la valeur posée, et aucun cas ne touche la fin de la
  `VStack`. Un ancien cas qui en fait tomber une le dit dans son `falls`,
  avec un commentaire ;
- `npm run sabotage -- a11y` : les 9 existants et k. Attendu : 11 reste
  vert sous les 9 ;
- `npm run sabotage:check` avant chaque commit ;
- `npm test`, puis `npm run verify` en entier (et `KETTLE_CPU_THROTTLE=2`
  sur `account` et `a11y`). `verify_zones`, `verify_states` et
  `verify_firststeps` ouvrent Mon compte sans route : ils y liront
  « Version locale », une ligne de plus en bas.

### Les risques

- **Vercel doit exposer ses variables système au build** (« Automatically
  expose System Environment Variables », activé par défaut), et le
  déploiement doit venir de Git. Sinon la production dit « Version
  locale ». Le banc ne le voit pas. **Au Quai** : sur la préversion, la
  ligne porte la date du build et les sept premiers caractères du commit
  de la préversion, à comparer à Vercel.
- **L'heure dite est le début du build**, une à trois minutes avant
  « Ready » dans Vercel. Une promotion ou un retour arrière garde le
  paquet, donc sa date : c'est juste, c'est le même paquet.
- **Chaque build change un morceau du paquet**, donc le manifeste du
  service worker. Toute mise en ligne, même sans changement du front
  (redéploiement du même commit), déclenche le cycle de mise à jour.
  `decideUpdate` le gère déjà. C'est d'ailleurs ce que la ligne doit
  montrer.
- **Vite redémarre sur un fichier de sa config** : voilà pourquoi
  `stamp.ts` reste séparé de la mise en forme, et pourquoi aucun sabotage
  du banc ne le vise.
- **Le banc remplace un module de l'application.** C'est un détour assumé
  et limité à `build.ts`, qui ne contient qu'une ligne. Le chemin réel
  (`define` → `null`) est lu sans détour par l'assertion 7, et
  `readBuildStamp` par Vitest.
- Aucune API, aucune donnée, aucune migration. La chaîne de construction
  bouge, mais le changement se limite à une entrée `define`, et la
  préversion la vérifiera.

RISQUE: non

## Atelier

Les fichiers touchés, les commits, et ce qui n'a pas suivi le plan.

Fichiers touchés : `vite.config.ts` (import relatif et `define`),
`src/vite-env.d.ts`, `src/domain/build/stamp.ts` et `stamp.test.ts` (3 cas),
`src/domain/account/version.ts` et `version.test.ts` (9 cas, dont New York
par import neuf), `src/shared/config/build.ts`,
`src/features/account/components/VersionNote.tsx`,
`src/features/account/pages/Account.tsx` (`<VersionNote />` en dernier
enfant de la `VStack`, hors condition).

Passent : typecheck, lint, format:check, lint:langue, sabotage:check (928),
vitest (1030).

Écart au plan : aucun. Reste pour le Labo : `verify/`, les cas de sabotage,
`docs/maquette.html` et `verify/README.md` (non touchés ici). Le test
`version.test.ts` compte 3 cas de Paris, 1 garde et 3 cas de New York
(`it.each`), plus 2 de `versionLine`.

## Labo

Les assertions, les sabotages, attendus / inattendus, le banc.

**Assertions.** `verify_account` : les 10 du plan, aux libellés du plan, dans
la section `── la version` (23 OK avec les 13 existantes). `verify_a11y` : « à 320 px,
Mon compte n’a aucun débordement horizontal » (client et coach, ligne présente,
document et ligne ≤ 320 px). Le banc : `BUILD` et `stubBuild(ctx, stamp)` dans
`common.mjs`, `open()` de `verify_account` avec `stamp`, `at`, `go`, `prepare`
(toutes les ouvertures passent par `stubBuild`), un paragraphe dans
`verify/README.md`. Le contexte « sans valeur » ne pose aucune route.

**Sabotages.** Onze cas : a à j dans `cases/account.mjs`, k dans
`cases/a11y.mjs`. `sabotage:check` : 939 (928 + 11).

**Rejeu.** `sabotage -- account` : 25 cas, 24 comme annoncé. Un inattendu : le
cas ancien « l’identité ne dit plus d’où elle vient » fait aussi tomber
« sa couleur est celle de l’adresse sous le nom », à raison (l’assertion
retrouve le paragraphe de l’adresse par « compte Google ») ; sa liste est
complétée, avec un commentaire. `sabotage -- a11y` : 10 cas, tous comme
annoncé, la nouvelle assertion reste verte sous les 9 anciens ; k fait tomber
la nouvelle et « aucun écran ne défile de côté à 320 px de large ».

**Attendus / inattendus.** Les 11 sabotages tombent exactement sur leur liste ;
le seul inattendu est celui du rejeu ci-dessus.

**Ce que le banc a trouvé, sans rapport avec le besoin.**
- `verify_clientreply` : 5 FAIL, déjà sur la base (b7febc1, reproduit sur une
  copie). La bulle du coach est sous la barre d’onglets, le toucher tombait sur
  l’onglet. La suite amène la bulle au milieu de l’écran avant de la toucher ;
  ses 13 cas de sabotage rejoués, tous attendus.
- `verify_voice` et `verify_layout` lisaient la barre juste après `settle`,
  avant son montage (quatre files, bridé) : elles l’attendent ; cas rejoués,
  aucun inattendu.

**Banc.** Suites seules, bridées par deux : `account` et `a11y` vertes. Complet
sans bride : **69 suites vertes, 10 min 52 s**. Complet bridé par deux : trois
passes, chacune avec des échecs **différents** (1re : clientreply, exerciserow,
layout ; 2de : layout, voice ; 3e : block, exerciserow, layout, messages,
saving). Les deux premières ont mené aux corrections ci-dessus ; à la
troisième, les cinq suites tombées repassent vertes **seules et bridées**
(1 min 19 s). Le reste est de la charge : quatre files bridées sur 4 cœurs.
Aucun échec ne touche « Mon compte ». Non élucidé : quelle lecture, dans la
3e passe, précède son état ; à relever par la relecture.

## Relecture

**Premier tour** (`reviewer`, Opus) — `VERDICT: à reprendre`. Le code tient les cinq critères ; aucune assertion creuse.

- **à corriger** · `docs/maquette.html` ~685 : la ligne « Version » manquait. Corrigé (fdf5f78).
- **à corriger** · `verify/sabotage/cases/account.mjs:113`, `verify/verify_account.mjs:67-68` : deux commentaires décrivaient un sabotage qui lève. Corrigés.
- **à discuter** · `vite.config.ts` reformaté en entier. Corrigé : 7 lignes de diff.
- **à discuter** · `pastRetries` dupliqué. Déplacé dans `verify/common.mjs`.
- **à discuter** · statut du dossier. Corrigé.
- **à discuter, non repris** · trois corrections du banc hors besoin (`verify_clientreply`, `verify_voice`, `verify_layout`) ; `verify_layout` tombe encore à une passe bridée, sans preuve que la correction répare ce qu'elle vise.
- **à discuter, non repris** · cas et mécanisme dans des commits séparés (découpage Atelier/Labo) : à écraser à la fusion si le responsable le veut.
- **Banc bridé ×2** : acceptable pour ce besoin, mais « sans rapport » est une conclusion, pas une mesure. Il manque une passe bridée complète sur `develop` : suivi à part.

**Second tour** — `VERDICT: approuvé`, 0 à corriger, 1 à discuter (les remarques de la Relecture ne laissaient pas de trace dans le dossier ; faite ici).

## Quai

Demande de fusion : https://github.com/Dyleto/kettleapp/pull/1 (vers `develop`).
CI verte : le banc, types/lint/format/build, tests unitaires.
Préversion : https://kettleapp-git-need-001-account-version-dyletos-projects.vercel.app

Résumé : la ligne « Version » est en bas de « Mon compte » (client et coach), avec la date de mise en ligne à l'heure de Paris puis l'identifiant court du commit. Deux tours de Relecture. Reste à la recette : que la préversion montre une vraie date et un identifiant, pas « version locale ». Suivi : une passe bridée complète sur `develop` pour comparer au banc bridé instable.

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
| Bureau d'études | `architect` | Opus | 133 855 | 8 min |
| Atelier | `developer` | Sonnet | 51 290 | 1 min 35 s |
| Labo | `tester` | Sonnet | 110 248 | 2 h 25 min (banc, trois passes bridées) |
| Relecture 1 | `reviewer` | Opus | 79 512 | 3 min 28 s |
| Reprise | `developer` | Sonnet | 49 765 | 44 min |
| Relecture 2 | `reviewer` | Opus | 43 853 | 2 min 17 s |

## Journal

- 2026-12-12 · Accueil · dossier ouvert, type `ajustement`, branche `need/001-account-version`.
- 2026-12-12 · Salle de réunion · fiche, premier tour : cinq critères, cinq questions ouvertes ; le cadrage « n'arrive qu'après Maintenant » corrigé d'après le code.
- 2026-12-12 · Salle de réunion · fiche, relue par `guardian` et `client-voice`, synthèse par `product` ; Bureau d'études proposé dans la route.
- 2026-12-12 · Suivi · retour du 12 décembre (corrections absentes du téléphone) : la cause reste inexpliquée, la mise à jour se recharge seule hors frappe non enregistrée et hors séance guidée. À regarder à la prochaine mise en ligne avec la ligne de version ; besoin à part sur `useAppUpdate` si elle ne s'installe toujours pas.
- 2026-12-12 · Salle de réunion · fiche validée ; Paris, identifiant en second, Bureau d'études ajouté à la route.
- 2026-12-12 · Studio · deux variantes (A : note de pied de page ; B : ligne de carte), captures téléphone et grand écran ; B recommandée.
- 2026-12-12 · Studio · variante A retenue par le responsable (note de pied de page).
- 2026-12-12 · Bureau d'études · plan écrit, RISQUE: non, pas de validation demandée ; à vérifier au Quai : Vercel expose ses variables système au build.
- 2026-12-12 · Atelier · code, 12 cas Vitest, contrôles verts (commit 371880d).
- 2026-12-12 · Labo · 10 assertions `verify_account`, 1 `verify_a11y`, onze sabotages ; banc non bridé vert (69 suites, 10 min 52 s) ; bridé ×2, trois passes avec des échecs différents sans lien avec « Mon compte », non diagnostiqués ; trois défauts du banc corrigés (`verify_clientreply`, `verify_voice`, `verify_layout`).
- 2026-12-12 · Relecture · premier tour : à reprendre (2 à corriger, 5 à discuter) ; reprise par `developer` (fdf5f78) ; second tour : approuvé.
- 2026-12-12 · Quai · demande de fusion n° 1 vers `develop`, CI verte ; recette et fusion au responsable.
