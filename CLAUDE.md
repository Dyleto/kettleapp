# Kettle — conventions du projet

## La règle de langue

Elle est fixe et ne se discute pas au cas par cas.

| Ce dont il s'agit | Langue |
|---|---|
| Tout ce qui est technique — identifiants, types, noms de fichiers, de dossiers, de branches, de scripts npm | **anglais** |
| **Tous** les commentaires, y compris les blocs de documentation en tête de fichier | **français** |
| Tout texte affiché au client ou au coach — libellés, `aria-label`, messages d'erreur, titres de page | **français** |

Pourquoi cette répartition : le code s'écrit dans la langue de son écosystème,
les commentaires dans celle de l'équipe qui les lit, et l'interface dans celle
des personnes qui s'en servent. Kettle s'adresse à des francophones.

Un commentaire peut donc citer un libellé français sans que cela pose de
question, et un identifiant ne porte jamais d'accent.

`npm run lint:langue` vérifie la règle plutôt que de la surveiller, et la CI
l'appelle. Il vérifie trois choses : que les commentaires sont en français,
que les identifiants sont en anglais, et que les textes affichés tutoient.

Pour les commentaires, la règle a été annoncée tenue quatre fois sans l'être,
à cause de quatre angles morts : « on » qui compte comme un mot français ; un
seuil de trois mots anglais qui laissait passer les commentaires d'une ligne ;
un commentaire anglais citant un libellé français, dont l'accent concluait au
français ; et enfin la liste de mots anglais elle-même, incomplète par
construction. Le script retire ce qui est cité, puis signale tout bloc de
quatre mots de prose sans aucune marque de français — c'est le français qu'on
exige, c'est donc le français qu'on vérifie. Un marqueur de route, un trait de
séparation, une directive et une adresse en sont exemptés : ce n'est pas de la
prose.

Pour les identifiants, c'est une liste de mots français, avec la faiblesse
d'une liste ; plus une règle sans exception : un identifiant ne porte jamais
d'accent. Sept noms sont exemptés et chacun porte sa raison dans le script —
cinq sont les clés d'un enregistrement déjà posé dans le `localStorage` des
clients, que les traduire rendrait illisible.

## La voix

**Kettle tutoie tout le monde, coach compris.** Le coach était vouvoyé et le
client tutoyé, sauf là où quelqu'un avait oublié : la page des modèles
tutoyait le coach, l'invitation vouvoyait le client, et « Mon compte »
portait dix-huit bascules pour choisir sa voix selon l'espace. Une règle à
deux branches se trompe de branche.

`lint:langue` refuse donc, hors commentaires, « vous », « votre », « vos »,
« veuillez » et tout verbe en « -ez » — les pronoms seuls ne suffisent pas,
« Ajoutez une séance » n'en porte aucun. Les pages légales en sont
exemptées : ce sont des documents, et les réécrire est une décision
éditoriale, pas une correction.

Quatre autres règles, que le script ne voit pas et que `verify_voice` lit à
l'écran :

- ne pas accorder ce qu'on ne connaît pas — « Julie t'invite sur Kettle », et
  non « vous invite à le rejoindre » ;
- « de » et « que » s'élident devant une voyelle — « la séance d'Inès »,
  « la fiche d'Air Squat » : un nom qu'on ne connaît pas passe par `elide`
  (`domain/text/elision.ts`) ;
- un onglet et l'écran qu'il ouvre portent le même nom ;
- à qui un texte s'adresse dépend de qui le lit : le mot du client est « ton
  mot » pour lui, « son mot » pour son coach.

Une panne dit ce qui est sauf (« Ton programme n'a pas bougé »), sans point
d'exclamation ni « Oups ».

## Les commentaires

Chaque fonction, méthode, composant et hook exporté porte un commentaire qui
dit **pourquoi**, pas ce que le code fait déjà lire. Un nom bien choisi dit le
quoi ; le commentaire sert à ce que le code ne peut pas dire : la contrainte
qui a imposé cette forme, le défaut que cela répare, le piège qui attend celui
qui voudra simplifier.

Ce qui vaut d'être écrit :

- ce qu'on a essayé avant et pourquoi ça ne marchait pas ;
- une mesure (« mesuré : 5,4 Ko pour cinq séances ») plutôt qu'une impression ;
- un retour du terrain, cité tel quel ;
- la raison d'un choix qui paraîtra arbitraire dans six mois.

Ce qui ne vaut pas la peine : paraphraser la ligne suivante.

## Les types viennent de l'API

`src/shared/types/contract.ts` est engendré par kettleapp-api depuis les
schémas Zod qu'il applique à ses réponses. Ne pas le modifier à la main : cela
ne changerait rien à ce que l'API envoie, cela ferait seulement mentir les
types.

Pour le mettre à jour : `npm run contract:build` côté API, puis recopier
`contract/kettle-contract.ts` ici. `npm run contract:check` compare les deux
copies à l'octet quand le dépôt de l'API est à côté ; aucun formateur ne doit
toucher au fichier, c'est cette identité qui rend la comparaison possible.

`src/shared/types/index.ts` ne décrit plus rien : il nomme. Chaque type du
produit — `Session`, `Client`, `CompletedSession` — est un alias d'un type du
contrat. Un type écrit à la main ici serait une seconde description de la même
chose, et les deux divergeraient : c'est déjà arrivé, sur un `endDate` que
l'API n'a jamais envoyé et sur des `Date` qui sont des chaînes.

## Les frontières

`shared`, `kit` et `domain` n'importent aucune fonctionnalité : ce sont les
fonctionnalités qui les lisent. `domain` n'importe ni React ni le kit : c'est
de la logique, qui se teste sans écran. Une fonctionnalité n'entre dans une
autre que par son `index.ts`, qui dit ce qu'elle prête.

ESLint les tient (`eslint.config.js`), parce que la mémoire ne les tenait
pas : `shared` lisait deux fois l'authentification, et quinze imports
entraient dans une autre fonctionnalité par l'intérieur.

## La discipline de vérification

Un vert ne vaut que si on l'a cassé. Pour chaque mécanisme vérifié, on le
sabote dans le code et on s'assure que l'assertion qui le couvre tombe — et
elle seule. Une assertion qui reste verte quand le mécanisme est cassé ne
vérifie pas ce qu'elle prétend.

Un script de sabotage doit vérifier qu'il a bien saboté quelque chose. Un
motif qui ne correspond plus — parce que le formateur est passé, par exemple —
laisse croire que l'assertion est creuse alors que rien n'a été cassé.

Les sabotages du banc vivent dans `verify/sabotage/`, un fichier de cas par
suite. Un cas s'écrit avec le mécanisme qu'il couvre, dans le même commit.
Il ne se rejoue pas à chaque changement — les 928 prennent plus de trois heures,
répartis sur quatre copies du dépôt (`verify/README.md`) : ils se rejouent
en une passe complète avant une fusion sur `main`, suite par suite
(`npm run sabotage -- <suite>`). `npm run sabotage:check` ne lance aucun
navigateur et se lance avant chaque commit : il s'assure que chaque motif
désigne encore un endroit du code, et un seul.

Une assertion ajoutée à une suite se rejoue contre tous les cas de cette
suite, dans le même commit (`npm run sabotage -- <suite>`) : un cas plus
ancien peut la faire tomber à juste titre, et il doit alors le dire. La passe
complète d'avant `main` (S3) a trouvé treize cas qui ne tombaient pas comme
annoncé ; neuf venaient d'une assertion ajoutée sans que les cas de sa suite
soient rejoués. Cela coûte de quelques minutes à une demi-heure selon la
suite — moins que de les retrouver trois heures plus tard, mêlés aux autres.

## Les deux niveaux de vérification

`npm test` (Vitest) éprouve la logique pure, sans navigateur : quelques
secondes. `npm run verify` mène l'application dans un vrai navigateur :
soixante-neuf suites, dix minutes environ sur quatre files, et davantage
en CI. Il attend des états — plus de requête en vol, plus de changement du
DOM, plus d'animation — et non des durées ; une durée voulue s'écrit
`hold(page, ms, raison)`. `KETTLE_CPU_THROTTLE=2` bride le processeur des
pages : c'est ainsi qu'on voit avant de pousser ce que la CI, plus lente,
verra.

Ils ne se remplacent pas. Le banc attrape ce que l'écran fait — un bouton
sorti de l'écran, un repos qui cache un bloc, une séance qui cesse
d'enregistrer. Vitest attrape ce que les fonctions décident, sur des cas qui
ne se construisent pas par l'écran : une séance sans bloc, deux bilans à la
seconde près, une renumérotation de rangs.

Aucun test unitaire ne monte de composant : ce serait reconstituer un
navigateur en moins fidèle, et le banc est là pour cela.

Le banc attrape aussi ce qu'aucun outil d'analyse ne voit. Le renommage des
identifiants a réécrit quatre libellés affichés. Trois ont été vus par le
relevé des textes qui encadrait l'opération ; le quatrième — « Reprendre où tu
en étais » devenu « où informal en étais » — a échappé aux deux, parce que le
relevé empruntait son motif au masque qu'il surveillait, et qu'un
point-virgule d'entité HTML (`&nbsp;`) les aveuglait tous les deux. C'est le
banc qui l'a dit, en lisant l'écran. Un outil qui partage le défaut de ce
qu'il surveille ne surveille rien.

Les décors de test (`fixtures.ts`) sont déterminés : deux décors par défaut
sont identiques. Un identifiant engendré par un compteur avait rendu vaines
des assertions entières — elles constataient un écart d'identifiant, pas
celui qu'elles visaient, et un sabotage ne les faisait pas tomber.

## Ce que la refonte a fixé

Des règles nées écran par écran (`docs/plan-refonte.md`), qui valent pour
tous :

- **Les états.** Un chargement montre les formes de l'écran
  (`LoadingShapes`), jamais une roue seule ; passé dix secondes, il le dit
  (`SlowNotice`). Une lecture qui échoue le dit dans sa zone
  (`ZoneFailure`), et le reste de l'écran demeure. Sans réseau, un bandeau
  (`OfflineBanner`) ; l'atelier réessaie seul au retour.
- **Les messages.** Un seul à la fois : le nouveau remplace celui qui est
  là. Trois secondes, six pour une panne, huit pour « Annuler ». Jamais
  pour un enregistrement automatique, que la ligne d'état de l'atelier dit
  déjà. Tout passe par `toaster.create`, qui tient la règle.
- **Le mouvement.** Les keyframes vivent au thème, le tempo au kit
  (`MOTION`), et chaque animation porte `_motionReduce`. Les valeurs sont
  celles du tableau « Mouvement » de la maquette (`docs/maquette.html`).
  Une animation se rejoue sans démonter son élément (`useReplay`) :
  démonté, un champ perd sa sélection, une scène son état.
- **Les couleurs du texte.** Le corail en texte ou en icône prend
  `app.error.fg` : sa teinte de fond ne tient pas 4,5:1 sur les surfaces
  sombres, 4,0:1 dans un menu. L'ambre en texte posé sur sa propre teinte —
  une pastille — prend `app.primary.fg`, pour la même raison.
- **L'accessibilité.** Un seul titre de niveau 1 visible par écran ; un
  `main id="contenu"`, que vise le lien « Aller au contenu » ; rien de plus
  large que 320 px ; ce qui se glisse se déplace aussi par un menu
  (« Monter », « Descendre »), et le glisser se dit en français
  (`dragSpeech`). `verify_a11y` tient ces règles ; la relecture, écran par
  écran avec axe-core, est décrite au plan (H1b).
- **Les gestes.** Tirer pour recharger relit ce que l'écran montre, et lui
  seul (`PullToRefresh`) ; il vit sur les quatre écrans que la maquette
  prévoit — l'accueil, le programme, Progrès et « À lire » —, ceux dont le
  contenu change par l'autre. Une feuille se ferme en la tirant par sa
  barre (`Sheet`), sauf celle qui pose une question.
- **La nouvelle version** attend ce qui n'est pas encore enregistré
  (`useUnsavedWork`), et ne coupe jamais une séance en cours.

## L'Office

`/need` fait passer un besoin par l'Office : un agent par poste — cadrage en
réunion, maquette, plan technique, dev, tests, relecture —, chacun avec son
modèle et son effort (`.claude/agents/`), et un dossier par besoin
(`docs/office/needs/`) par lequel ils se passent le travail. L'Office livre
une demande de fusion sur `develop` ; il ne fusionne jamais, et s'arrête pour
les validations. Voir `docs/office/README.md`.

Les agents suivent ce fichier : il reste la référence, et une règle ajoutée
ici vaut pour eux sans qu'on retouche leurs consignes.

## Le banc d'essai

`verify/` mène l'application dans un vrai navigateur et lit ce qu'elle affiche.
`npm run verify` lance toutes les suites ; il faut que le front tourne
(`npx vite`). Voir `verify/README.md`.

## Ce qui garde le projet

La CI (`.github/workflows/ci.yml`) lance à chaque poussée : `typecheck`,
`lint` (strict, zéro avertissement), `format:check`, `build`, et le banc au
complet. Rien ne doit être fusionné sur une CI rouge.
