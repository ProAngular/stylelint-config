# @proangular/stylelint-config

Shared [Stylelint](https://stylelint.io) configuration for Angular SCSS. It
builds on `stylelint-config-standard-scss`, sorts properties alphabetically and
enforces logical properties.

## Setup

1. Install the package. npm adds Stylelint with it, because it is a peer
   dependency:

   ```sh
   npm install -D @proangular/stylelint-config
   ```

2. Create `.stylelintrc.json` in the root of the repository:

   ```json
   {
     "extends": "@proangular/stylelint-config"
   }
   ```

3. Add the scripts to `package.json`:

   ```json
   {
     "scripts": {
       "stylelint": "stylelint \"src/**/*.scss\"",
       "stylelint:fix": "stylelint \"src/**/*.scss\" --fix"
     }
   }
   ```

Format with Prettier as well. This config leaves formatting to it and raises no
problems with the way it wraps SCSS.

## Rules

On top of the standard SCSS rules:

- Properties and custom properties are alphabetical. The only exceptions are
  shorthands that would otherwise come after a longhand they reset, so `all`
  comes first and `border-radius` comes before `border-end-end-radius`.
- Properties and keywords are logical: `margin-inline-start` instead of
  `margin-left`, `inline-size` instead of `width`, `text-align: start` instead
  of `left`. `margin`, `padding` and similar shorthands take one value, because
  two or more are physical sides.
- Raw colors live in one partial named `_colors.scss`. Everywhere else uses
  theme tokens.
- Partials load through `@use` with a namespace, never `@import` or `as *`.
- `max-inline-size` takes no `ch` values. The layout sets the line length.
- Comments have no decorative lines.

[src/index.ts](src/index.ts) lists every rule with a link to its documentation.

`--fix` sorts properties and replaces physical properties and keywords. It
assumes a left-to-right layout, so `left` becomes `inline-start`. A project
written right to left sets `languageOptions.directionality` in its own config.

## Exceptions

Disable comments have no effect. An exception goes in the project's config, for
the files that need it and with the reason. JSON has no comments, so use
`stylelint.config.js` instead of `.stylelintrc.json` once there is one:

```js
export default {
  extends: '@proangular/stylelint-config',
  overrides: [
    {
      // The map library positions markers from the top left corner.
      files: ['src/app/components/map/map.scss'],
      rules: {
        'property-layout-mappings': [
          'flow-relative',
          { ignoreProperties: ['left', 'top'] },
        ],
      },
    },
  ],
};
```

Setting a rule again replaces its options. `property-layout-mappings` already
allows the physical `overflow` and `overscroll-behavior` properties, because the
logical versions are too new for the browsers Angular supports. Repeat those if
the same files use them.

## Versions

The major version matches the Angular major the config is written for, so
`22.x.x` goes with Angular 22.

## Development

You need the Node and npm versions listed under `engines` in `package.json`.

```sh
npm ci
npm run format:check
npm run lint
npm run typecheck
npm run test:coverage
npm run build
```

The tests lint the files in `fixtures/`. A `*.fixed.scss` file is what `--fix`
makes of the file it is named after.

See [Releasing](.docs/releasing.md) for how a version gets to npm.

## License

[MIT](LICENSE)
