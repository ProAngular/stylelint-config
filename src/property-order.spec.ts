import mdnProperties from 'mdn-data/css/properties.json' with { type: 'json' };
import { describe, expect, it } from 'vitest';

import { createPropertyOrder } from './property-order.js';

interface MdnProperty {
  /** For a shorthand, the longhands it resets. */
  readonly initial: string | readonly string[];
}

const PROPERTIES: Readonly<Record<string, MdnProperty>> = mdnProperties;

/** Lists each shorthand that comes after a longhand it resets. */
function findLateShorthands(order: readonly string[]): string[] {
  return Object.entries(PROPERTIES)
    .flatMap(([shorthand, { initial }]: [string, MdnProperty]): string[] =>
      typeof initial === 'string'
        ? []
        : initial
            .filter(
              (longhand: string): boolean =>
                order.includes(longhand) &&
                order.indexOf(shorthand) > order.indexOf(longhand),
            )
            .map((longhand: string): string => `${shorthand} > ${longhand}`),
    )
    .sort();
}

describe('createPropertyOrder', (): void => {
  it('lists every property once', (): void => {
    const order: string[] = createPropertyOrder();

    expect(new Set(order).size).toBe(order.length);
  });

  it('starts with all, which resets everything else', (): void => {
    expect(createPropertyOrder()[0]).toBe('all');
  });

  it('is alphabetical apart from the properties it moves', (): void => {
    const moved: readonly string[] = [
      'all',
      'border-block-style',
      'border-block-width',
      'border-color',
      'border-inline-style',
      'border-inline-width',
      'border-radius',
      'border-style',
      'border-width',
      'column-gap',
      'columns',
      'contain-intrinsic-size',
      'flex-flow',
    ];
    const order: string[] = createPropertyOrder().filter(
      (property: string): boolean => !moved.includes(property),
    );

    expect(order).toEqual([...order].sort());
  });

  it('puts shorthands before the longhands they reset', (): void => {
    expect(findLateShorthands(createPropertyOrder())).toEqual([
      // An older version of the grid shorthand reset the gap. It no longer does.
      'grid > column-gap',
      // Old names for the gap properties.
      'grid-gap > grid-column-gap',
      // The logical property rule does not allow bottom.
      'inset > bottom',
      // These set both of their longhands, so they are never used together.
      'place-content > align-content',
      'place-content > justify-content',
      'place-items > align-items',
      'place-items > justify-items',
      'place-self > align-self',
      'place-self > justify-self',
    ]);
  });

  it('puts border shorthands before the logical longhands', (): void => {
    const order: string[] = createPropertyOrder();

    expect(order.indexOf('border-radius')).toBeLessThan(
      order.indexOf('border-end-end-radius'),
    );
    expect(order.indexOf('border-color')).toBeLessThan(
      order.indexOf('border-block-color'),
    );
    expect(order.indexOf('border-style')).toBeLessThan(
      order.indexOf('border-block-style'),
    );
    expect(order.indexOf('border-width')).toBeLessThan(
      order.indexOf('border-block-width'),
    );
  });
});
