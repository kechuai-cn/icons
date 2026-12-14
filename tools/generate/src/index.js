import { readdirSync, readFileSync, writeFileSync, mkdirSync, unlinkSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('../../../', import.meta.url)));
const SVG_DIR = join(ROOT, 'packages', 'core', 'src', 'svg');

const OUT = {
  vanilla: join(ROOT, 'packages', 'vanilla', 'src', 'icons'),
  react: join(ROOT, 'packages', 'react', 'src', 'icons'),
  vue: join(ROOT, 'packages', 'vue', 'src', 'icons'),
  astro: join(ROOT, 'packages', 'astro', 'src', 'icons'),
};

const VARIANTS = ['text-color', 'text-cn', 'brand-color', 'brand', 'color', 'text'];
const ACRONYMS = new Set(['ai', 'api', 'aws', 'cli', 'cn', 'cpu', 'gpt', 'id', 'llm', 'ui']);

function splitId(id) {
  for (const variant of VARIANTS) {
    const suffix = `-${variant}`;
    if (id.endsWith(suffix)) return { base: id.slice(0, -suffix.length), variant };
  }
  return { base: id, variant: '' };
}

function pascalCase(id) {
  return id
    .split('-')
    .map((part) => (ACRONYMS.has(part) ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1)))
    .join('');
}

function jsAttrName(name) {
  return name.replace(/[-:]([a-z])/g, (_, char) => char.toUpperCase());
}

function parseSvg(svg) {
  const match = svg.trim().match(/^<svg\b([^>]*)>([\s\S]*?)<\/svg>$/i);
  if (!match) throw new Error('Unrecognized SVG structure');

  const rawAttrs = {};
  const jsAttrs = {};
  for (const [, key, value] of match[1].matchAll(/([a-zA-Z_:][\w:.-]*)\s*=\s*"([^"]*)"/g)) {
    rawAttrs[key] = value;
    jsAttrs[jsAttrName(key)] = value;
  }

  const inner = match[2].trim();
  const title = inner.match(/<title>([^<]*)<\/title>/i)?.[1] ?? '';
  return { rawAttrs, jsAttrs, inner, title };
}

const quote = (value) => JSON.stringify(String(value));

function write(file, content) {
  writeFileSync(file, content, 'utf8');
}

function prepareDir(dir, expected) {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    if (!expected.has(entry)) unlinkSync(join(dir, entry));
  }
}

function compile() {
  const files = readdirSync(SVG_DIR).filter((file) => file.endsWith('.svg')).sort();
  if (!files.length) throw new Error(`No SVG files found in ${SVG_DIR}`);

  const ids = files.map((file) => file.slice(0, -4));
  const tsFiles = new Set(ids.map((id) => `${id}.ts`));
  const astroFiles = new Set(ids.map((id) => `${id}.astro`));
  prepareDir(OUT.vanilla, tsFiles);
  prepareDir(OUT.react, tsFiles);
  prepareDir(OUT.vue, tsFiles);
  prepareDir(OUT.astro, astroFiles);

  const icons = [];

  for (const file of files) {
    const id = file.slice(0, -4);
    const svg = readFileSync(join(SVG_DIR, file), 'utf8').trim();
    const { rawAttrs, jsAttrs, inner, title } = parseSvg(svg);
    const { base, variant } = splitId(id);
    const name = pascalCase(id);

    icons.push({ id, base, variant, name, title, viewBox: rawAttrs.viewBox ?? '' });

    // Vanilla: the untouched SVG string, importable as `@kechuai/icons-vanilla/<id>`.
    write(join(OUT.vanilla, `${id}.ts`), `export const svg: string = ${quote(svg)};\nexport default svg;\n`);

    // React / Vue: a shared runtime + per-icon data module.
    // React DOM expects camelCase SVG props; Vue/Astro need the original SVG spelling.
    const reactData = `${JSON.stringify(jsAttrs)}, ${quote(inner)}, ${quote(name)}`;
    const vueData = `${JSON.stringify(rawAttrs)}, ${quote(inner)}, ${quote(name)}`;
    write(
      join(OUT.react, `${id}.ts`),
      `import { createIcon } from '../runtime.js';\n\nexport default createIcon(${reactData});\n`,
    );
    write(
      join(OUT.vue, `${id}.ts`),
      `import { createIcon } from '../runtime.js';\n\nexport default createIcon(${vueData});\n`,
    );

    // Astro: a self-contained component, safe to import from an Astro project.
    const { style: baseStyle, ...svgAttrs } = rawAttrs;
    const attrString = Object.entries(svgAttrs)
      .map(([key, value]) => `${key}=${quote(value)}`)
      .join(' ');
    write(
      join(OUT.astro, `${id}.astro`),
      [
        '---',
        'const { size, color, class: className, style, ...rest } = Astro.props;',
        'const styles = [',
        `  ${quote(baseStyle ?? '')},`,
        "  size ? `font-size:${typeof size === 'number' ? `${size}px` : size}` : '',",
        "  color ? `color:${color}` : '',",
        "  typeof style === 'string' ? style : '',",
        '].filter(Boolean).join(\';\');',
        '---',
        `<svg ${attrString} {...rest} class={className} style={styles} set:html={${quote(inner)}} />`,
        '',
      ].join('\n'),
    );
  }

  writeIndex(icons);
  return icons;
}

function writeIndex(icons) {
  const vanillaDir = join(ROOT, 'packages', 'vanilla', 'src');
  const reactDir = join(ROOT, 'packages', 'react', 'src');
  const vueDir = join(ROOT, 'packages', 'vue', 'src');

  const allImports = icons.map((icon, i) => `import icon${i} from './icons/${icon.id}.js';`).join('\n');
  const allEntries = icons.map((icon, i) => `  ${quote(icon.id)}: icon${i},`).join('\n');
  write(
    join(vanillaDir, 'all.ts'),
    [
      allImports,
      '',
      'const registry: Record<string, string> = {',
      allEntries,
      '};',
      '',
      'export const iconIds: string[] = Object.keys(registry);',
      'export function getIcon(id: string): string | null {',
      '  return registry[id] ?? null;',
      '}',
      'export function hasIcon(id: string): boolean {',
      '  return Object.prototype.hasOwnProperty.call(registry, id);',
      '}',
      '',
    ].join('\n'),
  );
  write(join(vanillaDir, 'index.ts'), "export { getIcon, hasIcon, iconIds } from './all.js';\n");

  const metadata = icons.map((icon) => ({
    id: icon.id,
    base: icon.base,
    variant: icon.variant,
    name: icon.name,
    title: icon.title,
    viewBox: icon.viewBox,
  }));
  write(
    join(vanillaDir, 'metadata.ts'),
    [
      'export interface IconMeta {',
      '  id: string;',
      '  base: string;',
      '  variant: string;',
      '  name: string;',
      '  title: string;',
      '  viewBox: string;',
      '}',
      '',
      `export const icons: IconMeta[] = ${JSON.stringify(metadata, null, 2)};`,
      '',
    ].join('\n'),
  );

  for (const dir of [reactDir, vueDir]) {
    write(
      join(dir, 'index.ts'),
      icons.map((icon) => `export { default as ${icon.name} } from './icons/${icon.id}.js';`).join('\n') + '\n',
    );
  }
}

const icons = compile();
const grouped = new Set(icons.map((icon) => icon.base));
console.log(`Generated ${icons.length} icons / ${grouped.size} brands as TS/Astro sources across four packages.`);
