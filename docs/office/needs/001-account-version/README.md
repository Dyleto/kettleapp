# 001 — La version dans « Mon compte »

| | |
|---|---|
| Type | `ajustement` |
| Route | Accueil → Salle de réunion → Studio → Atelier → Labo → Relecture → Quai |
| Branche | `need/001-account-version` |
| Statut | en cours |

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
séance. La ligne de version servira justement à dire lequel de ces cas
on a vécu.

### Pour qui

- Le responsable, d'abord : il compare ce que dit l'appareil avec la
  dernière mise en ligne.
- Le client et le coach qu'il dépanne, au téléphone, application
  installée : ils lisent la ligne à voix haute ou en font une capture.
- Les deux espaces : « Mon compte » est un seul écran (`Account.tsx`),
  la ligne y vient pour les deux. Téléphone d'abord ; grand écran aussi,
  sans traitement particulier.

### Critères d'acceptation

1. Sur « Mon compte », côté client comme côté coach, une ligne dit la
   version de l'application : la date et l'heure de sa mise en ligne, en
   français (« 12 décembre à 14 h 32 »), et un identifiant court — les
   sept premiers caractères du commit déployé.
2. La valeur est fixée à la construction du paquet, pas au chargement :
   deux chargements du même paquet, à des heures différentes, montrent
   exactement la même ligne.
3. La ligne ne dépend ni de l'API ni du réseau : elle reste quand le
   résumé du compte est en panne (`ZoneFailure`) et quand l'appareil est
   hors ligne.
4. Construite sans identifiant de déploiement (en local, sur le banc),
   la ligne le dit — « version locale » — plutôt que d'afficher un
   identifiant vide ou inventé.
5. Elle est discrète : en bas de l'écran, après les actions, en texte
   atténué au contraste du kit ; elle ne déborde pas à 320 px et se lit
   d'un tenant au lecteur d'écran.

### Ce que le banc lira

Suite `verify_account`, plus une assertion dans `verify_a11y`.

1. « Mon compte du client montre la ligne de version, avec la date et
   l'identifiant que le paquet porte » ; la même pour « Mon compte du
   coach ». Le banc doit pouvoir poser une valeur connue au lancement de
   `vite` — la façon est au Bureau d'études. Sabotage : la ligne retirée
   du coach seul ; l'identifiant tronqué à six.
2. « Deux chargements de Mon compte, l'horloge avancée d'une heure entre
   les deux, montrent la même ligne de version ». Sabotage : la date lue
   à `Date.now()` au rendu.
3. « Le résumé du compte en panne, la ligne de version reste à l'écran » ;
   « hors ligne, la ligne de version reste à l'écran ». Sabotage : la
   ligne rangée sous la condition `data &&`.
4. « Sans identifiant de déploiement, la ligne dit « version locale » et
   aucun identifiant ». Sabotage : le repli retiré.
5. « À 320 px, Mon compte n'a aucun débordement horizontal avec la ligne
   de version » (`verify_a11y`) ; « la ligne de version vient après
   « Supprimer mon compte » dans l'ordre du document ».

Côté Vitest, la mise en forme de la date est de la logique pure
(`domain/`) : « une mise en ligne du 12 décembre à 14 h 32 se dit
« 12 décembre à 14 h 32 » », minuit et le 1ᵉʳ du mois compris.

### Hors périmètre

- **Le mécanisme de mise à jour** (`useAppUpdate`, `decideUpdate`, le
  bandeau) : ce besoin montre la version, il ne change pas la façon dont
  elle arrive. Si la ligne révèle un défaut, c'est un besoin à part.
- **Un bouton « Rechercher une mise à jour »** ou un état « à jour » :
  l'application ne sait pas ce qui est en ligne sans le demander, et elle
  le demande déjà chaque minute.
- **La version de l'API** : un autre dépôt, un autre déploiement ; un
  `ajustement` ne touche pas l'API.
- **Un numéro tenu à la main** (`1.0.0` → `1.1.0`) : personne ne le
  tiendrait, et il mentirait au premier oubli.
- **Une page « Nouveautés »** : un autre besoin.
- **Copier la version** : une capture ou la lecture à voix haute
  suffisent.

### Questions ouvertes

- Date et identifiant, ou l'un des deux ? — Recommandation : les deux ;
  la date se lit au téléphone, l'identifiant tranche entre deux mises en
  ligne du même jour et se retrouve tel quel dans Vercel.
- La date de quoi : la construction du paquet ou le commit ? —
  Recommandation : la construction, c'est elle qui arrive sur l'appareil.
- Une préversion Vercel (depuis `develop` ou une branche) doit-elle le
  dire, par exemple « préversion » ? — Recommandation : oui si c'est
  gratuit (Vercel le dit au build), sinon non ; à trancher au Bureau
  d'études.
- Le retour du 12 décembre : le téléphone montrait-il le bandeau, ou
  sortait-il d'une séance guidée ? — Recommandation : le responsable
  regarde la ligne à la prochaine mise en ligne ; si la version ne
  s'installe toujours pas sans séance ni frappe en cours, on ouvre un
  besoin sur `useAppUpdate`.
- Faut-il ajouter la ligne à la maquette (`docs/maquette.html`) ? —
  Recommandation : oui, au Studio, dans le cadre « Compte d'un client ».

### Les voix

Les remarques de chaque voix, et ce que Produit en a fait.

## Studio

Les deux variantes, ce que chacune choisit, la recommandation, et la variante
retenue.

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

## Consommation

| Pièce | Agent | Modèle | Jetons | Durée |
|---|---|---|---|---|

## Journal

- 2026-12-12 · Accueil · dossier ouvert, type `ajustement`, branche `need/001-account-version`.
- 2026-12-12 · Salle de réunion · fiche, premier tour : cinq critères, cinq questions ouvertes ; le cadrage « n'arrive qu'après Maintenant » corrigé d'après le code.
