import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { check, resolveConfig } from 'prettier';
import type { Options } from 'prettier';
import stylelint from 'stylelint';
import type { LintResult, LinterResult, Warning } from 'stylelint';
import { describe, expect, it } from 'vitest';

import config from './index.js';

const ROOT: string = fileURLToPath(new URL('..', import.meta.url));

function fixturePath(name: string): string {
  return fileURLToPath(new URL(`../fixtures/${name}`, import.meta.url));
}

function readFixture(name: string): Promise<string> {
  return readFile(fixturePath(name), 'utf8');
}

function lint(
  code: string,
  codeFilename: string,
  fix: boolean = false,
): Promise<LinterResult> {
  return stylelint.lint({
    code,
    codeFilename,
    config,
    configBasedir: ROOT,
    fix,
  });
}

/** Lints a fixture and lists its problems as `line rule`, in line order. */
async function lintFixture(name: string): Promise<string[]> {
  const { results }: LinterResult = await lint(
    await readFixture(name),
    fixturePath(name),
  );

  return results.flatMap((result: LintResult): string[] => {
    expect(result.invalidOptionWarnings).toEqual([]);
    expect(result.deprecations).toEqual([]);

    return result.warnings
      .toSorted((a: Warning, b: Warning): number => a.line - b.line)
      .map(({ line, rule }: Warning): string => `${String(line)} ${rule}`);
  });
}

async function fixFixture(name: string): Promise<string | undefined> {
  const { code }: LinterResult = await lint(
    await readFixture(name),
    fixturePath(name),
    true,
  );

  return code;
}

describe('config', (): void => {
  it('reports properties and custom properties out of order', async (): Promise<void> => {
    expect(await lintFixture('order.scss')).toEqual([
      '3 order/custom-properties-alphabetical-order',
      '6 order/properties-order',
      '7 order/properties-order',
      '8 order/properties-order',
      '8 declaration-block-no-shorthand-property-overrides',
      '13 order/properties-order',
    ]);
  });

  it('reports physical properties and keywords', async (): Promise<void> => {
    expect(await lintFixture('logical.scss')).toEqual([
      '2 value-keyword-layout-mappings',
      '3 property-layout-mappings',
      '4 property-layout-mappings',
      '5 property-layout-mappings',
      '6 property-layout-mappings',
      '8 value-keyword-layout-mappings',
      '9 property-layout-mappings',
      '10 property-layout-mappings',
    ]);
  });

  it('reports code that breaks the SCSS conventions', async (): Promise<void> => {
    expect(await lintFixture('conventions.scss')).toEqual([
      '1 scss/at-use-no-unnamespaced',
      '2 at-rule-disallowed-list',
      '4 comment-pattern',
      '6 comment-pattern',
      '7 selector-class-pattern',
      '8 color-no-hex',
      '9 function-disallowed-list',
      '10 color-named',
      '14 declaration-property-unit-disallowed-list',
      '19 color-no-hex',
    ]);
  });

  it('allows raw colors in the colors partial', async (): Promise<void> => {
    expect(await lintFixture('styles/_colors.scss')).toEqual([]);
  });

  it.each(['logical', 'order'])(
    'fixes %s problems in one run',
    async (name: string): Promise<void> => {
      expect(await fixFixture(`${name}.scss`)).toBe(
        await readFixture(`${name}.fixed.scss`),
      );
    },
  );

  it.each(['logical.fixed.scss', 'order.fixed.scss', 'valid.scss'])(
    'accepts %s as Prettier formats it',
    async (name: string): Promise<void> => {
      const options: Options | null = await resolveConfig(fixturePath(name));

      expect(
        await check(await readFixture(name), {
          ...options,
          filepath: fixturePath(name),
        }),
      ).toBe(true);
      expect(await lintFixture(name)).toEqual([]);
    },
  );
});
