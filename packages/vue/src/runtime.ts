import { defineComponent, h, type PropType } from 'vue';

export interface IconProps {
  /** Sets `font-size`; the SVGs are sized in `em`, so this scales the icon. */
  size?: number | string;
  /** Overrides the inherited `currentColor`. */
  color?: string;
}

function styleToObject(style: unknown): Record<string, string | number> {
  if (!style) return {};
  if (typeof style === 'object') return { ...(style as Record<string, string | number>) };
  if (typeof style !== 'string') return {};

  const result: Record<string, string> = {};
  for (const part of style.split(';')) {
    const index = part.indexOf(':');
    if (index === -1) continue;
    const key = part
      .slice(0, index)
      .trim()
      .replace(/-([a-z])/g, (_, char: string) => char.toUpperCase());
    const value = part.slice(index + 1).trim();
    if (key) result[key] = value;
  }
  return result;
}

function toCssSize(size: number | string): string {
  return typeof size === 'number' ? `${size}px` : size;
}

export function createIcon(attrs: Record<string, string>, inner: string, name: string) {
  const { style: baseStyle, ...svgAttrs } = attrs;

  return defineComponent({
    name,
    props: {
      size: [String, Number] as PropType<number | string>,
      color: String,
    },
    setup(props, { attrs: passthrough }) {
      return () =>
        h('svg', {
          ...svgAttrs,
          ...passthrough,
          style: {
            ...styleToObject(baseStyle),
            ...(props.size !== undefined ? { fontSize: toCssSize(props.size) } : {}),
            ...(props.color ? { color: props.color } : {}),
            ...styleToObject(passthrough.style),
          },
          innerHTML: inner,
        });
    },
  });
}

export type IconComponent = ReturnType<typeof createIcon>;
