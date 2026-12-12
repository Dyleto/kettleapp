/**
 * La mise en page tient : ce que le terrain a vu se casser, et que rien
 * d'autre ne mesure.
 *
 * Chaque cas est un retour d'utilisation, cité dans le composant qu'il a
 * fait changer. Aucun n'empêchait de s'entraîner, et c'est pour cela qu'ils
 * avaient passé le banc : on y lit ce que l'écran dit, rarement sur combien
 * de lignes il le dit, ni si une seconde barre de défilement l'accompagne.
 *
 * - « Pompes : Excentriques » sur trois lignes, coupé en plein mot, quand
 *   ses voisines en prennent deux ;
 * - la charge décalée d'une vingtaine de pixels sur sa légende ;
 * - une barre de défilement grise dans la séance, en mode mobile ;
 * - le mot pour le coach sur une seule ligne ;
 * - « 10 kg » sur deux lignes face à un long nom, et une charge record
 *   poussée sur deux lignes par sa pastille ;
 * - deux barres de défilement côte à côte dans les écrans du coach, le bas
 *   du panneau caché ;
 * - l'aperçu de l'atelier qui remonte avec la page, au bas d'une longue
 *   séance.
 */
import {
  launch,
  ok,
  failureCount,
  signIn,
  start,
  passBlock,
  finishFromPause,
  MOBILE,
  API,
  BASE,
  COACHES,
  settle,
} from './common.mjs';

const browser = await launch();
const CLIENT = '507f1f77bcf86cd799439012';

/** Combien de lignes occupe un élément de texte. */
const lineCount = (el) =>
  el.evaluate((node) => {
    const style = getComputedStyle(node);
    const line =
      parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.5;
    return Math.round(node.getBoundingClientRect().height / line);
  });

/**
 * Un panneau collant : défile-t-il à part, et où est-il dans l'écran.
 * `inner` compte ce qui dépasse de lui et ne se lit qu'en le faisant
 * défiler lui-même.
 */
const panel = (p, selector) =>
  p.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return {
      inner: el.scrollHeight - el.clientHeight,
      top: Math.round(r.top),
      bottom: Math.round(r.bottom),
      height: Math.round(r.height),
      screen: innerHeight,
    };
  }, selector);

/** Le nom du retour : face à lui, « 10 kg » passait sur deux lignes. */
const LONG_NAME = 'Mobilité dynamique haut du corps';

/**
 * Dans un panneau, la valeur de la ligne qui porte `LONG_NAME` : son texte,
 * et sur combien de lignes il tient.
 */
const longValue = (p, selector) =>
  p.evaluate(
    ([sel, name]) => {
      const scope = document.querySelector(sel);
      const label = [...(scope?.querySelectorAll('*') ?? [])].find(
        (el) => el.childElementCount === 0 && el.textContent === name
      );
      let row = label;
      while (row && row !== scope && !row.querySelector('[data-done-value]'))
        row = row.parentElement;
      const value = row?.querySelector('[data-done-value]');
      if (!value) return null;
      const style = getComputedStyle(value);
      return {
        text: value.innerText,
        lines: Math.round(
          value.getBoundingClientRect().height / parseFloat(style.lineHeight)
        ),
      };
    },
    [selector, LONG_NAME]
  );

const scrollToEnd = async (p) => {
  await p.evaluate(() => scrollTo(0, document.scrollingElement.scrollHeight));
  // Un défilement programmé se pose à la frame suivante, et un panneau
  // collant se replace avec lui.
  await p.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => done(null)))
  );
};

const { program } = await (await fetch(`${API}/api/client/program`)).json();
const sess2 = program.sessions.find((s) => s._id === 'sess2');
const classic = sess2.blocks.find((b) => b.type === 'classic');

{
  console.log('\n── la séance guidée, sur téléphone');
  // Le nom du retour, avec le repos d'une minute trente qui prend sa place
  // dans la ligne ; et assez de séries pour que la liste défile.
  const named = (exercise, name, id) => ({
    ...exercise,
    exercise: { ...exercise.exercise, _id: id, name },
  });
  const long = {
    ...sess2,
    _id: 'sess-layout',
    order: 9,
    blocks: [
      {
        ...classic,
        _id: 'layout-block',
        order: 1,
        exercises: [
          {
            ...named(classic.exercises[0], 'Pompes : Excentriques', 'ex-exc'),
            order: 1,
            sets: 3,
            reps: 8,
            restBetweenSets: 90,
          },
          { ...classic.exercises[1], order: 2 },
          {
            ...named(classic.exercises[0], 'Rowing un bras', 'ex-row'),
            order: 3,
            sets: 4,
          },
        ],
      },
    ],
  };
  /** La séance ouverte dans un nouveau contexte de `from`. */
  const open = async (from, options) => {
    const context = await from.newContext(options);
    await context.route(/\/api\/client\/program(\?|$)/, (r) =>
      r.fulfill({
        json: {
          program: { ...program, sessions: [...program.sessions, long] },
          coaches: COACHES,
        },
      })
    );
    const page = await signIn(context);
    await start(page, 'sess-layout');
    return { context, page };
  };
  const { context: ctx, page: p } = await open(browser, MOBILE);

  const names = p.locator('[aria-label="Séance guidée"] [data-set-name]');
  const lines = [];
  for (const name of await names.all())
    lines.push([await name.innerText(), await lineCount(name)]);
  const tallest = Math.max(0, ...lines.map(([, n]) => n));
  ok(
    'un nom long tient sur deux lignes, son rang à sa suite',
    lines.some(([t]) => t.startsWith('Pompes : Excentriques')) && tallest <= 2,
    lines
      .filter(([, n]) => n > 1)
      .map(([t, n]) => `${t.replace(/\s+/g, ' ')} : ${n} lignes`)
      .join(' · ') || `${lines.length} ligne(s)`
  );

  await ctx.close();

  // La barre se voit dans un navigateur d'ordinateur rétréci à la taille
  // d'un téléphone — c'est là que le retour l'a vue. Un téléphone émulé
  // dessine des barres qui s'effacent, et Playwright n'en dessine aucune
  // tant qu'on ne les lui demande pas.
  const drawn = await launch({ scrollbars: true });
  const narrow = await open(drawn, { viewport: { width: 390, height: 844 } });
  const scroller = await narrow.page.evaluate(() => {
    const el = document.querySelector(
      '[aria-label="Séance guidée"] [data-list-scroll]'
    );
    if (!el) return null;
    const before = el.scrollTop;
    el.scrollTop = 80;
    const moved = el.scrollTop !== before;
    el.scrollTop = before;
    return {
      overflow: el.scrollHeight - el.clientHeight,
      bar: el.offsetWidth - el.clientWidth,
      moved,
    };
  });
  ok(
    'la liste d’un long bloc défile, sans barre de défilement',
    !!scroller && scroller.overflow > 0 && scroller.moved && scroller.bar === 0,
    JSON.stringify(scroller)
  );
  await drawn.close();
}

{
  console.log('\n── la charge');
  const ctx = await browser.newContext(MOBILE);
  const p = await signIn(ctx);
  await start(p, 'sess2');
  await passBlock(p);
  // Le centre de ce qui se lit — les chiffres et l'unité — contre celui de
  // la colonne, que la légende occupe. Les chiffres se mesurent dans une
  // copie au même style : un champ ne dit pas où son texte commence.
  const centring = await p.evaluate(() => {
    const input = document.querySelector(
      '[data-set-hero] input[aria-label^="Poids utilisé"]'
    );
    if (!input) return null;
    const group = input.closest('[data-jump="stepper"]');
    const unit = group.lastElementChild;
    const style = getComputedStyle(input);
    const probe = document.createElement('span');
    for (const key of [
      'fontFamily',
      'fontSize',
      'fontWeight',
      'fontStretch',
      'fontVariantNumeric',
      'letterSpacing',
    ])
      probe.style[key] = style[key];
    probe.style.position = 'absolute';
    probe.style.whiteSpace = 'pre';
    probe.textContent = input.value;
    document.body.append(probe);
    const width = probe.getBoundingClientRect().width;
    probe.remove();
    const box = input.getBoundingClientRect();
    const inner =
      box.width -
      parseFloat(style.paddingLeft) -
      parseFloat(style.paddingRight);
    const shift =
      style.textAlign === 'center'
        ? (inner - width) / 2
        : /right|end/.test(style.textAlign)
          ? inner - width
          : 0;
    const left = box.left + parseFloat(style.paddingLeft) + shift;
    const right = unit.getBoundingClientRect().right;
    const column = group.parentElement.getBoundingClientRect();
    return {
      value: input.value,
      offset: Math.round((left + right) / 2 - (column.left + column.right) / 2),
    };
  });
  ok(
    'la charge se centre sur sa légende',
    !!centring && centring.value !== '' && Math.abs(centring.offset) <= 3,
    centring ? `« ${centring.value} » décalé de ${centring.offset} px` : ''
  );

  console.log('\n── le ressenti');
  await finishFromPause(p);
  await p
    .getByRole('button', { name: 'Continuer', exact: true })
    .click({ timeout: 2000 })
    .catch(() => {});
  await settle(p);
  const field = p.getByRole('textbox', { name: /^Un mot pour/ });
  const rows = (await field.count())
    ? await field.evaluate((el) => {
        const style = getComputedStyle(el);
        const inner =
          el.clientHeight -
          parseFloat(style.paddingTop) -
          parseFloat(style.paddingBottom);
        return Math.round(inner / parseFloat(style.lineHeight));
      })
    : 0;
  ok(
    'le mot pour le coach s’ouvre sur trois lignes',
    rows >= 3,
    `${rows} ligne(s)`
  );
  await ctx.close();
}

{
  console.log('\n── Progrès : la charge d’un record');
  const ctx = await browser.newContext(MOBILE);
  const p = await signIn(ctx);
  await p.goto(`${BASE}/client/history`, { waitUntil: 'domcontentloaded' });
  await settle(p);
  await p
    .locator('[data-movement]')
    .filter({ hasText: 'Goblet Squat' })
    .click({ timeout: 2000 })
    .catch(() => {});
  await settle(p);
  const record = p
    .getByRole('dialog', { name: 'Goblet Squat' })
    .locator('[data-passage]')
    .filter({ hasText: 'Record' });
  const shape = (await record.count())
    ? await record.first().evaluate((row) => {
        const value = row.querySelector('[data-passage-value]');
        const tag = [...row.querySelectorAll('*')].find(
          (el) => el.childElementCount === 0 && el.textContent === 'Record'
        );
        const style = getComputedStyle(value);
        const v = value.getBoundingClientRect();
        return {
          lines: Math.round(v.height / parseFloat(style.lineHeight)),
          below: tag.getBoundingClientRect().top >= v.bottom - 1,
        };
      })
    : null;
  ok(
    'un record garde sa charge sur une ligne, « Record » dessous',
    !!shape && shape.lines === 1 && shape.below,
    JSON.stringify(shape)
  );
  await ctx.close();
}

{
  console.log('\n── « À lire » : une valeur face à un long nom');
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 520 },
  });
  // Le nom du retour, et une charge : la ligne où « 10 kg » passait sur
  // deux lignes. Une séance à elle, et non une du serveur d'essai : ouvrir
  // une séance l'y marque lue, et la suivante n'y serait plus.
  const item = {
    client: { _id: CLIENT, firstName: 'Sarah', lastName: 'Martin' },
    completed: {
      _id: 'layout-done',
      originalSessionId: 'sess2',
      sessionOrder: 2,
      sessionName: 'Haut du corps',
      viewedByCoach: false,
      replies: [],
      completedAt: new Date(Date.now() - 3_600_000).toISOString(),
      feedback: { effort: 2 },
      blocks: [
        {
          type: 'classic',
          order: 1,
          exercises: [
            {
              exercise: {
                _id: 'ex-mobility',
                name: LONG_NAME,
              },
              order: 1,
              performed: { sets: [{ weight: 10, reps: 10 }] },
            },
            // De quoi dépasser l'écran : depuis que le panneau ne liste plus
            // que ce qui a été noté, une seule ligne le laissait plus court
            // que 520 px, et un panneau plafonné ne défilait pas — le
            // sabotage ne faisait rien tomber (S3).
            ...['Goblet Squat', 'Rowing', 'Fentes', 'Presse', 'Swing'].map(
              (name, i) => ({
                exercise: { _id: `ex-layout-${i}`, name },
                order: i + 2,
                performed: { sets: [{ weight: 12 + 2 * i, reps: 10 }] },
              })
            ),
          ],
        },
      ],
    },
  };
  await ctx.route(/\/api\/coach\/inbox(\?|$)/, (r) =>
    new URL(r.request().url()).searchParams.get('state') === 'read'
      ? r.fulfill({ json: { total: 0, items: [] } })
      : r.fulfill({ json: { total: 1, items: [item] } })
  );
  const p = await signIn(ctx);
  await p.goto(`${BASE}/coach`, { waitUntil: 'domcontentloaded' });
  await settle(p);
  await p
    .getByRole('button', { name: /^Ouvrir la séance de Sarah/ })
    .click({ timeout: 2000 })
    .catch(() => {});
  await settle(p);
  const aside = 'aside[aria-label="La séance ouverte"]';
  const value = p
    .locator(`${aside} [data-done-value]`)
    .filter({ hasText: '10 kg' })
    .first();
  const valueLines = (await value.count()) ? await lineCount(value) : 0;
  ok(
    '« 10 kg » tient sur une ligne face à « Mobilité dynamique haut du corps »',
    valueLines === 1,
    `${valueLines} ligne(s)`
  );
  const opened = await panel(p, aside);
  ok(
    'la séance ouverte ne défile pas à part',
    // Plus haute que l'écran, sans quoi un panneau plafonné ne défilerait
    // pas non plus, et l'assertion ne dirait rien.
    !!opened && opened.inner <= 1 && opened.height > opened.screen,
    JSON.stringify(opened)
  );
  await ctx.close();
}

{
  console.log('\n── Clients : l’aperçu, plus haut que l’écran');
  const { history } = await (await fetch(`${API}/api/client/history`)).json();
  const row = (o) => ({
    unseenCount: 0,
    linkedAt: '2026-08-01T10:00:00.000Z',
    tagIds: [],
    weekDone: 1,
    weekTarget: 3,
    sessionCount: 3,
    recentEfforts: [3, 3],
    lastCompletedAt: '2026-11-20T10:00:00.000Z',
    ...o,
  });
  // Assez de clients pour que la page défile bien au-delà du panneau.
  const roster = [
    row({ _id: CLIENT, firstName: 'Sarah', lastName: 'Martin' }),
    ...Array.from({ length: 30 }, (_, i) =>
      row({ _id: `c${i}`, firstName: `Client${i}`, lastName: 'Essai' })
    ),
  ];
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 520 },
  });
  await ctx.route(/\/api\/coach\/clients(\?|$)/, (r) =>
    r.fulfill({ json: roster })
  );
  await ctx.route(new RegExp(`/api/coach/clients/${CLIENT}/history`), (r) =>
    r.fulfill({ json: history })
  );
  const p = await signIn(ctx);
  await p.goto(`${BASE}/coach/clients`, { waitUntil: 'domcontentloaded' });
  await settle(p);
  await p
    .locator(`main [data-client-row="${CLIENT}"]`)
    .click({ timeout: 2000 })
    .catch(() => {});
  await settle(p);
  const aside = 'aside[aria-label="Aperçu du client"]';
  const before = await panel(p, aside);
  ok(
    'l’aperçu du client ne défile pas à part',
    !!before && before.inner <= 1 && before.height > before.screen,
    JSON.stringify(before)
  );
  // À mi-page, et non au bas : là, la fin de la liste remonte le panneau
  // d'elle-même, et son bas se lisait même collé par le haut.
  await p.evaluate(() => scrollTo(0, 600));
  await p.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => done(null)))
  );
  const after = await panel(p, aside);
  const room = await p.evaluate(
    () => document.scrollingElement.scrollHeight - scrollY - innerHeight
  );
  ok(
    '  → pendant que la page défile, son bas se lit',
    !!after &&
      room > 200 &&
      after.bottom <= after.screen &&
      after.bottom > after.screen - 60,
    `${JSON.stringify(after)} · encore ${room} px de page`
  );
  await ctx.close();
}

{
  console.log('\n── les ressentis d’un client, et Progrès');
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 520 },
  });
  // Le serveur d'essai ne garde pas d'historique côté coach : celui du
  // client en tient lieu, comme dans `verify_journal`. Le mouvement chargé
  // y prend le nom du retour, face auquel la valeur passait à la ligne.
  const { history } = await (await fetch(`${API}/api/client/history`)).json();
  const renamed = history.map((done) => ({
    ...done,
    blocks: done.blocks.map((block) => ({
      ...block,
      exercises: block.exercises.map((entry) =>
        entry.exercise?._id === 'ex2'
          ? { ...entry, exercise: { ...entry.exercise, name: LONG_NAME } }
          : entry
      ),
    })),
  }));
  await ctx.route(new RegExp(`/api/coach/clients/${CLIENT}/history`), (r) =>
    r.fulfill({ json: renamed })
  );
  const p = await signIn(ctx);
  await p.goto(`${BASE}/coach/clients/${CLIENT}/journal`, {
    waitUntil: 'domcontentloaded',
  });
  await settle(p);
  await p
    .locator('main [data-journal-row="cs6"]')
    .click({ timeout: 2000 })
    .catch(() => {});
  await settle(p);
  const journal = await panel(p, 'aside[aria-label="Séance ouverte"]');
  ok(
    'dans les ressentis, la séance ouverte ne défile pas à part',
    !!journal && journal.inner <= 1 && journal.height > 200,
    JSON.stringify(journal)
  );
  const journalValue = await longValue(p, 'aside[aria-label="Séance ouverte"]');
  ok(
    '  → face à un long nom, sa valeur tient sur une ligne',
    journalValue?.lines === 1,
    JSON.stringify(journalValue)
  );
  await ctx.close();

  const client = await browser.newContext({
    viewport: { width: 1280, height: 520 },
  });
  await client.route(/\/api\/client\/history(\?|$)/, (r) =>
    r.fulfill({ json: { history: renamed } })
  );
  const c = await signIn(client);
  await c.goto(`${BASE}/client/history`, { waitUntil: 'domcontentloaded' });
  await settle(c);
  await c
    .locator('main [data-session-row="cs6"]')
    .click({ timeout: 2000 })
    .catch(() => {});
  await settle(c);
  const progress = await panel(c, 'aside[aria-label="Séance ouverte"]');
  ok(
    'dans Progrès, la séance ouverte ne défile pas à part',
    !!progress && progress.inner <= 1 && progress.height > 200,
    JSON.stringify(progress)
  );
  const progressValue = await longValue(
    c,
    'aside[aria-label="Séance ouverte"]'
  );
  ok(
    '  → là aussi, la valeur tient sur une ligne',
    progressValue?.lines === 1,
    JSON.stringify(progressValue)
  );
  await client.close();
}

{
  console.log('\n── l’atelier : l’aperçu au bas d’une longue séance');
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const detail = await (
    await fetch(`${API}/api/coach/clients/${CLIENT}`)
  ).json();
  // Six blocs : la séance descend bien au-delà de l'écran.
  const sessions = detail.program.sessions.map((session, i) =>
    i === 1
      ? {
          ...session,
          blocks: Array.from({ length: 6 }, (_, n) => ({
            ...session.blocks[n % session.blocks.length],
            _id: `layout-${n}`,
            order: n + 1,
          })),
        }
      : session
  );
  await ctx.route(new RegExp(`/api/coach/clients/${CLIENT}$`), (r) =>
    r.request().method() === 'GET'
      ? r.fulfill({
          json: { ...detail, program: { ...detail.program, sessions } },
        })
      : r.continue()
  );
  const p = await signIn(ctx);
  await p.goto(`${BASE}/coach/clients/${CLIENT}/s/2`, {
    waitUntil: 'domcontentloaded',
  });
  await settle(p);
  await scrollToEnd(p);
  const preview = await panel(p, '[data-workshop-aside]');
  const scrolled = await p.evaluate(() => Math.round(scrollY));
  ok(
    'l’aperçu suit la page jusqu’au bas de la séance',
    !!preview && scrolled > 200 && preview.top >= 0 && preview.top <= 40,
    `défilé de ${scrolled} px · ${JSON.stringify(preview)}`
  );
  await ctx.close();
}

{
  console.log('\n── ce qui se touche montre la main');
  // Les boutons visibles et actifs dont le curseur n'est pas la main. La
  // poignée qu'on saisit garde la sienne : elle se glisse avant de se
  // toucher.
  const arrows = (p) =>
    p.evaluate(() =>
      [
        ...document.querySelectorAll(
          'button:not(:disabled):not([aria-disabled="true"]), [role="button"]:not([aria-disabled="true"])'
        ),
      ]
        .filter((el) => el.getClientRects().length > 0)
        .filter(
          (el) =>
            !['pointer', 'grab', 'grabbing'].includes(
              getComputedStyle(el).cursor
            )
        )
        .map(
          (el) =>
            el.getAttribute('aria-label') ||
            el.innerText.trim().split('\n')[0] ||
            el.tagName.toLowerCase()
        )
    );
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const p = await signIn(ctx);
  const found = [];
  for (const path of [
    '/coach',
    `/coach/clients/${CLIENT}/s/1`,
    `/coach/clients/${CLIENT}/journal`,
  ]) {
    await p.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' });
    await settle(p);
    found.push(...(await arrows(p)).map((name) => `${path} : ${name}`));
  }
  ok(
    'aucun bouton ne garde la flèche, dans « À lire », l’atelier et les ressentis',
    found.length === 0,
    found.slice(0, 6).join(' · ') || 'tous en main'
  );
  await ctx.close();
}

{
  console.log('\n── la marque : la barre du téléphone et l’onglet');
  const ctx = await browser.newContext(MOBILE);
  const p = await signIn(ctx);
  await p.goto(`${BASE}/client`, { waitUntil: 'domcontentloaded' });
  await settle(p);
  // La barre se monte après l'authentification : lue juste après `settle`,
  // elle manquait quand le banc tourne à quatre files.
  await p
    .locator('header [data-brand]')
    .first()
    .waitFor({ timeout: 8000 })
    .catch(() => {});
  const brand = await p.evaluate(() => {
    const el = document.querySelector('header [data-brand]');
    return el
      ? {
          mascot: !!el.querySelector('[data-mascot]'),
          text: el.innerText.trim(),
          visible: el.getClientRects().length > 0,
        }
      : null;
  });
  ok(
    'sur téléphone, le personnage précède « KETTLE »',
    !!brand && brand.visible && brand.mascot && brand.text === 'KETTLE',
    JSON.stringify(brand)
  );
  // Celui de l'accueil, à côté de « Salut », doublait celui de la barre,
  // quelques pixels plus haut.
  const mascots = (page) =>
    page.evaluate(
      () =>
        [...document.querySelectorAll('[data-mascot]')].filter(
          (el) => el.getClientRects().length > 0
        ).length
    );
  const onPhone = await mascots(p);
  ok(
    '  → un seul personnage à l’écran : celui de la barre',
    onPhone === 1,
    `${onPhone} personnage(s)`
  );
  // Le navigateur prend la première icône qu'il sait lire : le SVG, s'il est
  // annoncé, et c'est lui qui porte le personnage.
  const icon = await p.evaluate(
    () =>
      document.querySelector('link[rel="icon"][type="image/svg+xml"]')?.href ??
      null
  );
  const svg = icon ? await (await fetch(icon)).text().catch(() => '') : '';
  ok(
    'l’onglet porte le personnage, en SVG',
    svg.includes('M41 75q9 8 18 0') && svg.includes('#CF9F3F'),
    icon ?? '(pas d’icône SVG annoncée)'
  );
  await ctx.close();

  // Sur grand écran, la barre n'est pas là : le personnage salue à côté de
  // « Salut ».
  const wide = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const w = await signIn(wide);
  await w.goto(`${BASE}/client`, { waitUntil: 'domcontentloaded' });
  await settle(w);
  await w
    .getByText(/^Salut/)
    .first()
    .waitFor({ timeout: 4000 })
    .catch(() => {});
  const greeting = await w.evaluate(() => {
    const hello = [...document.querySelectorAll('main [data-mascot]')].filter(
      (el) => el.getClientRects().length > 0
    );
    return {
      inMain: hello.length,
      beside: hello[0]?.parentElement?.parentElement?.innerText.trim() ?? '',
    };
  });
  ok(
    'sur grand écran, le personnage salue à côté de « Salut »',
    greeting.inMain === 1 && /Salut/.test(greeting.beside),
    JSON.stringify(greeting)
  );
  await wide.close();
}

await browser.close();
process.exit(failureCount() > 0 ? 1 : 0);
