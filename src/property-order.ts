import { all as knownProperties } from 'known-css-properties';

/**
 * Properties that would sort on the wrong side of a shorthand. Each key moves
 * to just before its value, so that a shorthand always comes before the
 * longhands it resets.
 *
 * `place-content`, `place-items` and `place-self` stay alphabetical. They set
 * both of their longhands, so there is no reason to use them together.
 */
const PROPERTIES_TO_MOVE: Readonly<Record<string, string>> = {
  'border-block-style': 'border-block-end',
  'border-block-width': 'border-block-end',
  'border-color': 'border-block',
  'border-inline-style': 'border-inline-end',
  'border-inline-width': 'border-inline-end',
  'border-radius': 'border-block',
  'border-style': 'border-block',
  'border-width': 'border-block',
  'column-gap': 'grid',
  columns: 'column-count',
  'contain-intrinsic-size': 'contain-intrinsic-block-size',
  'flex-flow': 'flex-direction',
};

/**
 * Builds the property list for `order/properties-order`: alphabetical, except
 * where that would put a shorthand after a longhand it resets.
 *
 * `order/properties-alphabetical-order` cannot express those exceptions. Its
 * fix would move `border-end-end-radius` above `border-radius` and `all` below
 * `align-items`, which changes how the page renders.
 */
export function createPropertyOrder(): string[] {
  const order: string[] = knownProperties
    .filter(
      (property: string): boolean =>
        property !== 'all' &&
        !property.startsWith('-') &&
        !(property in PROPERTIES_TO_MOVE),
    )
    .sort();

  for (const [property, nextProperty] of Object.entries(PROPERTIES_TO_MOVE)) {
    order.splice(order.indexOf(nextProperty), 0, property);
  }

  return ['all', ...order];
}
