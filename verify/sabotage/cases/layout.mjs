/** Les sabotages de `verify_layout.mjs`. Voir `../run.mjs`. */

/** Un panneau collant redevient plafonné, avec son propre défilement. */
const capped = (file, indent, after) => ({
  file,
  from: `${indent}top={asideTop}\n${indent}${after}`,
  to: `${indent}top="24px"\n${indent}maxH="calc(100dvh - 48px)"\n${indent}overflowY="auto"\n${indent}${after}`,
});

export default {
  suite: 'verify_layout.mjs',
  cases: [
    {
      name: 'le rang redevient une colonne à part',
      // Le balisage d'avant, tel quel, sur les séries qui restent : le nom
      // sans la place libre, le rang qui ne cède rien, une cale entre eux.
      // Le nom garde `data-set-name` pour que la suite le mesure.
      edits: [
        {
          file: 'src/features/client/guided/scene/BlockSets.tsx',
          from: '              <SetName name={e.name} rank={rank} color="fg.muted" dim />',
          to:
            '              <Text fontSize="sm" color="fg.muted" minW={0} data-set-name>\n' +
            '                {e.name}\n' +
            '              </Text>\n' +
            '              {rank && (\n' +
            '                <Text fontSize="sm" color="fg.muted" opacity={0.7} flexShrink={0}>\n' +
            '                  · {rank}\n' +
            '                </Text>\n' +
            '              )}\n' +
            '              <Box flex={1} />',
        },
      ],
      falls: ['un nom long tient sur deux lignes, son rang à sa suite'],
    },
    {
      name: 'la barre de défilement revient dans la séance',
      edits: [
        {
          file: 'src/features/client/guided/SceneShell.tsx',
          from: "          '& *': { scrollbarWidth: 'none' },\n          '& *::-webkit-scrollbar': { display: 'none' },\n",
          to: '',
        },
      ],
      falls: ['la liste d’un long bloc défile, sans barre de défilement'],
    },
    {
      name: 'la charge se cale de nouveau à droite de quatre chiffres',
      edits: [
        {
          file: 'src/features/client/guided/scene/NumberStepper.tsx',
          from: '            w={`${Math.max(text.length, 1) + 0.4}ch`}',
          to: '            w="4.2ch"',
        },
        {
          file: 'src/features/client/guided/scene/NumberStepper.tsx',
          from: '            bg="transparent"\n            textAlign="center"',
          to: '            bg="transparent"\n            textAlign="right"',
        },
      ],
      falls: ['la charge se centre sur sa légende'],
    },
    {
      name: 'le mot pour le coach retombe à une ligne',
      edits: [
        {
          file: 'src/features/client/end/Feeling.tsx',
          from: '              rows={3}',
          to: '              rows={1}',
        },
      ],
      falls: ['le mot pour le coach s’ouvre sur trois lignes'],
    },
    {
      name: '« Record » revient à la suite de la charge',
      edits: [
        {
          file: 'src/features/client/progress/Movements.tsx',
          from: '              <VStack flex={1} minW={0} align="end" gap="4px">',
          to: '              <VStack flex={1} minW={0} align="end" gap="4px" flexDirection="row" justify="end">',
        },
      ],
      falls: ['un record garde sa charge sur une ligne, « Record » dessous'],
    },
    {
      // « À lire » et les ressentis écrivent leurs lignes par la même pièce
      // (`DoneLineList`) : la casser une fois fait tomber les deux écrans.
      name: 'dans « À lire » et les ressentis, le nom ne prend plus la place libre',
      edits: [
        {
          file: 'src/features/coach/journal/DoneLineList.tsx',
          from: '<VStack align="start" gap="2px" minW={0} flex={1}>',
          to: '<VStack align="start" gap="2px" minW={0}>',
        },
      ],
      falls: [
        '« 10 kg » tient sur une ligne face à « Mobilité dynamique haut du corps »',
        '→ face à un long nom, sa valeur tient sur une ligne',
      ],
    },
    {
      name: 'dans Progrès, le nom ne prend plus la place libre',
      edits: [
        {
          file: 'src/features/client/progress/CompletedDetail.tsx',
          from: '<VStack align="start" gap="2px" minW={0} flex={1}>',
          to: '<VStack align="start" gap="2px" minW={0}>',
        },
      ],
      falls: ['→ là aussi, la valeur tient sur une ligne'],
    },
    {
      name: 'la séance ouverte d’« À lire » défile de nouveau à part',
      edits: [
        capped(
          'src/features/coach/pages/Inbox.tsx',
          '            ',
          'bg="bg.rail"'
        ),
      ],
      falls: ['la séance ouverte ne défile pas à part'],
    },
    {
      name: 'l’aperçu du client défile de nouveau à part',
      edits: [
        capped(
          'src/features/coach/pages/Clients.tsx',
          '              ',
          'minW={0}'
        ),
      ],
      falls: ['l’aperçu du client ne défile pas à part'],
    },
    {
      name: 'la séance ouverte des ressentis défile de nouveau à part',
      edits: [
        capped(
          'src/features/coach/pages/ClientJournal.tsx',
          '                ',
          'bg="bg.surface"'
        ),
      ],
      falls: ['dans les ressentis, la séance ouverte ne défile pas à part'],
    },
    {
      name: 'la séance ouverte de Progrès défile de nouveau à part',
      edits: [
        capped(
          'src/features/client/progress/History.tsx',
          '                ',
          'bg="bg.surface"'
        ),
      ],
      falls: ['dans Progrès, la séance ouverte ne défile pas à part'],
    },
    {
      name: 'un panneau se colle toujours par le haut, même plus haut que l’écran',
      edits: [
        {
          file: 'src/kit/useStickyTop.ts',
          from: '      setTop(Math.min(gap, window.innerHeight - el.offsetHeight - gap));',
          to: '      setTop(gap);',
        },
      ],
      falls: ['→ pendant que la page défile, son bas se lit'],
    },
    {
      name: 'la colonne de l’aperçu n’est plus étirée',
      edits: [
        {
          file: 'src/features/coach/pages/ClientDetails.tsx',
          from: '              alignSelf="stretch"\n',
          to: '',
        },
      ],
      falls: ['l’aperçu suit la page jusqu’au bas de la séance'],
    },
    {
      name: 'les boutons nus retrouvent la flèche',
      edits: [
        {
          file: 'src/theme.ts',
          from: "      { cursor: 'pointer' },",
          to: '      {},',
        },
      ],
      falls: [
        'aucun bouton ne garde la flèche, dans « À lire », l’atelier et les ressentis',
      ],
    },
    {
      name: 'le personnage quitte la barre du téléphone',
      edits: [
        {
          file: 'src/shared/components/MobileTopBar.tsx',
          from: '        <Mascot mood="hello" size={22} />\n',
          to: '',
        },
      ],
      falls: [
        'sur téléphone, le personnage précède « KETTLE »',
        '→ un seul personnage à l’écran : celui de la barre',
      ],
    },
    {
      name: 'l’accueil du téléphone double de nouveau le personnage',
      edits: [
        {
          file: 'src/features/client/home/Today.tsx',
          from: '      <Box hideBelow="md" flexShrink={0} lineHeight={0}>',
          to: '      <Box flexShrink={0} lineHeight={0}>',
        },
      ],
      falls: ['→ un seul personnage à l’écran : celui de la barre'],
    },
    {
      name: 'le personnage de l’accueil disparaît partout',
      edits: [
        {
          file: 'src/features/client/home/Today.tsx',
          from: '      <Box hideBelow="md" flexShrink={0} lineHeight={0}>',
          to: '      <Box display="none" flexShrink={0} lineHeight={0}>',
        },
      ],
      falls: ['sur grand écran, le personnage salue à côté de « Salut »'],
    },
    {
      name: 'l’onglet perd son icône SVG',
      edits: [
        {
          file: 'index.html',
          from: '    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n',
          to: '',
        },
      ],
      falls: ['l’onglet porte le personnage, en SVG'],
    },
  ],
};
