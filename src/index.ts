import type { Config } from 'stylelint';

import { createPropertyOrder } from './property-order.js';

/**
 * Shared Stylelint config for Angular SCSS.
 *
 * Setting a rule again in a project replaces its options, so a project that
 * adds an exception repeats the exceptions listed here.
 */
const config: Config = {
  extends: ['stylelint-config-standard-scss'],
  plugins: ['stylelint-order'],

  // Exceptions belong in the config, with a reason, so disable comments do
  // nothing.
  ignoreDisables: true,

  // The layout rules need a direction to know which logical property replaces
  // a physical one. Without it they report the problem but cannot fix it.
  languageOptions: {
    directionality: { block: 'top-to-bottom', inline: 'left-to-right' },
  },

  rules: {
    /**
     * Load Sass with `@use` and `@forward`, never `@import`.
     * @see https://stylelint.io/user-guide/rules/at-rule-disallowed-list/
     */
    'at-rule-disallowed-list': ['import'],

    /**
     * Use theme tokens instead of named colors.
     * @see https://stylelint.io/user-guide/rules/color-named/
     */
    'color-named': 'never',

    /**
     * Use theme tokens instead of hex colors.
     * @see https://stylelint.io/user-guide/rules/color-no-hex/
     */
    'color-no-hex': true,

    /**
     * No decorative banner comments.
     * @see https://stylelint.io/user-guide/rules/comment-pattern/
     */
    'comment-pattern': [
      /^(?!.*([-=*#~_/])\1{3})/s,
      { message: 'Remove the decorative line from this comment.' },
    ],

    /**
     * Let the layout set the line length, not a `ch` limit on the text.
     * @see https://stylelint.io/user-guide/rules/declaration-property-unit-disallowed-list/
     */
    'declaration-property-unit-disallowed-list': {
      '/^max-(inline-size|width)$/': ['ch'],
    },

    /**
     * Use theme tokens instead of color functions.
     * @see https://stylelint.io/user-guide/rules/function-disallowed-list/
     */
    'function-disallowed-list': [
      'color',
      'hsl',
      'hsla',
      'hwb',
      'lab',
      'lch',
      'oklab',
      'oklch',
      'rgb',
      'rgba',
    ],

    /**
     * Use logical properties, such as `margin-inline-start`.
     * @see https://stylelint.io/user-guide/rules/property-layout-mappings/
     */
    'property-layout-mappings': [
      'flow-relative',
      {
        // The logical versions are too new for the browsers Angular supports.
        ignoreProperties: [
          /^overflow(-[xy])?$/,
          /^overscroll-behavior(-[xy])?$/,
        ],
      },
    ],

    /**
     * Load every partial with a namespace.
     * @see https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/at-use-no-unnamespaced/README.md
     */
    'scss/at-use-no-unnamespaced': true,

    /**
     * Off because Prettier ends a line with the operator when it wraps a long
     * expression.
     * @see https://github.com/stylelint-scss/stylelint-scss/blob/master/src/rules/operator-no-newline-after/README.md
     */
    'scss/operator-no-newline-after': null,

    /**
     * Use logical keywords, such as `text-align: start`.
     * @see https://stylelint.io/user-guide/rules/value-keyword-layout-mappings/
     */
    'value-keyword-layout-mappings': [
      'flow-relative',
      {
        // Browsers do not support logical keywords in these two properties.
        ignoreProperties: ['offset-anchor', 'offset-position'],
      },
    ],

    // The order rules come last, so one fix run sorts the properties the layout
    // rules renamed.

    /**
     * Sort custom properties alphabetically.
     * @see https://github.com/hudochenkov/stylelint-order/blob/master/rules/custom-properties-alphabetical-order/README.md
     */
    'order/custom-properties-alphabetical-order': true,

    /**
     * Sort properties alphabetically, with shorthands before the longhands they
     * reset.
     * @see https://github.com/hudochenkov/stylelint-order/blob/master/rules/properties-order/README.md
     */
    'order/properties-order': [createPropertyOrder()],
  },

  overrides: [
    {
      // The colors partial is the one place raw colors live.
      files: ['**/_colors.scss'],
      rules: {
        'color-named': null,
        'color-no-hex': null,
        'function-disallowed-list': null,
      },
    },
  ],
};

export default config;
