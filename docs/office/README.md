# L'Office de Kettle

Une petite entreprise d'agents : on lui donne un besoin, elle le mène jusqu'à
une demande de fusion sur `develop`, en s'arrêtant quand c'est au responsable
de trancher. Chaque poste est un agent de Claude Code, avec son modèle, son
effort et ses outils.

C'est la phase 1 : le parcours se met au point dans Claude Code, sur
claude.ai/code ou l'appli mobile. L'Office hébergé, et sa vue en pixel art,
viendront ensuite, sur les mêmes agents.

## S'en servir

Dans une session Claude Code ouverte sur `kettleapp` :

```
/need Sur l'accueil client, toucher la réponse du coach n'ouvre pas la séance.
```

Le Manager — la session elle-même — ouvre un dossier dans
`docs/office/needs/`, une branche `need/NNN-nom`, et déroule la route. Il
s'arrête trois fois pour toi : la fiche, la maquette, la livraison.

Démarre la session sur Sonnet (`/model sonnet`) : le Manager ne fait
qu'aiguiller, et les postes qui en ont besoin passent d'eux-mêmes sur Opus.

## Les pièces

| Pièce | Agent | Modèle, effort | Ce qui en sort | Validation |
|---|---|---|---|---|
| L'Accueil | le Manager | celui de la session | le type et la route | — |
| La Salle de réunion | `product`, `guardian`, `coach-voice` ou `client-voice` | Opus haut ; Sonnet moyen pour les voix | la fiche : problème, critères, ce que le banc lira, hors-périmètre | ✋ |
| Le Studio | `designer` | Sonnet moyen | deux maquettes HTML et leurs captures | ✋ |
| Le Bureau d'études | `architect` | Opus haut | le plan technique, et un drapeau de risque | ✋ si `RISQUE: oui` |
| L'Atelier | `developer` | Sonnet moyen | le code sur la branche, ses tests Vitest | — |
| Le Labo | `tester` | Sonnet moyen | les assertions, les sabotages, le banc | — |
| La Relecture | `reviewer` | Opus haut, lecture seule | les remarques, le verdict | — |
| Le Quai | le Manager, `clerk` | Haiku bas pour le Greffier | la demande de fusion, la CI, le résumé | ✋ ta recette, ta fusion |

Les agents vivent dans `.claude/agents/`, la procédure du Manager dans
`.claude/skills/need/`.

## Les routes

Tous les besoins ne passent pas partout : le Manager choisit au tri.

- `texte` : Atelier → Relecture → Quai.
- `bug` : Bureau d'études → Atelier → Labo → Relecture → Quai.
- `ajustement` : Salle de réunion → Studio si ce qu'on voit change → Atelier
  → Labo → Relecture → Quai.
- `fonctionnalité` : toutes les pièces.

## Le dossier

Un besoin, un dossier : `docs/office/needs/NNN-nom/`, rempli pièce par pièce
à partir de `need-template.md`. Les agents ne partagent pas leur contexte :
c'est par lui qu'ils se passent le travail, et c'est lui que l'Office
hébergé affichera. Il garde aussi les validations, avec tes mots, et la
consommation de chaque agent.

`decisions.md` garde ce qui a été tranché et qui vaut pour la suite.

## Le quota

Un abonnement Pro a une limite par fenêtre de cinq heures et une limite
hebdomadaire, communes à Claude et à Claude Code : l'Office puise dans les
mêmes que tes autres sessions. D'où un besoin à la fois, Opus pour trois
postes seulement, et une réunion à trois voix au plus.

Le banc et les sabotages ne consomment rien : ce sont Node et Chromium qui
tournent. La table « Consommation » de chaque dossier dira, après deux ou
trois besoins, si Pro suffit pour l'Office hébergé.
