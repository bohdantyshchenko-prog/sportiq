# VELQOR localization and language extension

## Shipped languages

The default product language packs are:
- \`en\` — English
- \`ru\` — Русский
- \`uk\` — Українська

The language selector is generated from \`N.i18n.available()\`. Newly registered locales appear in the selector and in the language-cycle action without changing the app shell.

## Locale model

The registry uses canonical BCP-47 language tags through \`Intl.getCanonicalLocales\`. Examples include \`fr\`, \`fr-CA\`, \`de-DE\`, \`pt-BR\` and \`ar\`.

Each locale registration has:
- a \`core\` object for legacy flat app labels exposed through \`N.t('key')\`;
- named namespaces (for example \`home\`, \`intelligence\`, \`timeline\`, \`geo\`, \`decisionLens\`, \`velqorTen\`, \`prelaunch\` and \`mvp\`);
- metadata for its native name, English name and text direction.

Missing namespace keys fall back to English defaults. A missing core key falls back to the registered English core dictionary. A locale should therefore translate every high-visibility screen before it is enabled for all users, even though the fallback keeps the UI usable during incremental translation.

## Adding a language

Add a small registration module after \`i18n-v67.js\` is loaded, or register it from a controlled application bootstrap:

\`\`\`js
window.NOVIQ.i18n.register('fr-CA', {
  core: {
    home: 'Accueil',
    matches: 'Matchs',
    profile: 'Profil'
  },
  home: {
    title: 'Votre contexte football',
    providerLive: 'DONNÉES DU FOURNISSEUR'
  },
  intelligence: {
    title: 'Analyse des facteurs',
    providerFacts: 'DONNÉES DU FOURNISSEUR'
  },
  timeline: {
    title: 'Chronologie du match'
  },
  geo: {
    title: 'Contexte régional'
  }
}, {
  nativeName: 'Français (Canada)',
  englishName: 'Canadian French',
  direction: 'ltr'
});
\`\`\`

To select it:

\`\`\`js
window.NOVIQ.i18n.setLanguage('fr-CA');
\`\`\`

Registration dispatches \`velqor:localeschange\`; selecting a language saves the preference and emits both \`velqor:languagechange\` and the legacy \`noviq:language-changed\` event. Existing profile and beta modules listen to the legacy event to remain compatible.

For full product coverage, provide translations for every namespace used by the enabled screens. The standard core locale keys can be inspected in \`data.js\` and \`N.copy.en\`; namespace keys can be inspected in the translation object within \`i18n-v67.js\` and module-specific copy objects.

## Right-to-left languages

Register an RTL language with \`direction: 'rtl'\`, for example \`ar\`. The language switcher sets both \`document.documentElement.lang\` and \`dir\`. This is the locale contract, not a guarantee that every screen is visually RTL-ready: validate navigation order, chart axes, numerical values, map controls, icons and mixed-direction football names before enabling RTL for production.

## Quality checks

The existing locale tests cover:
- canonical BCP-47 tags and custom \`fr-CA\` registration;
- native language display in \`available()\`;
- switching and persistence;
- legacy and current locale-change events;
- fallback to English for untranslated namespace keys.

Run:

\`\`\`bash
cd backend
npm test
cd ..
node tests/smoke.mjs
\`\`\`

Add a locale-specific test for every new language pack. Avoid copying English strings into a translation dictionary merely to make coverage appear complete; use the fallback intentionally and track untranslated keys as a localization task.
