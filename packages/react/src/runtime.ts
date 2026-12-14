import {
  createElement,
  forwardRef,
  type CSSProperties,
  type ForwardRefExoticComponent,
  type PropsWithoutRef,
  type RefAttributes,
  type SVGProps,
} from 'react';

export interface IconProps extends SVGProps<SVGSVGElement> {
  /** Sets `font-size`; the SVGs are sized in `em`, so this scales the icon. */
  size?: number | string;
  /** Overrides the inherited `currentColor`. */
  color?: string;
}

export type IconComponent = ForwardRefExoticComponent<PropsWithoutRef<IconProps> & RefAttributes<SVGSVGElement>>;

function styleToObject(style: CSSProperties | string | undefined): Record<string, string | number> {
  if (!style) return {};
  if (typeof style === 'object') return { ...style } as Record<string, string | number>;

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

export function createIcon(attrs: Record<string, string>, inner: string, displayName: string): IconComponent {
  const { style: baseStyle, ...svgAttrs } = attrs;

  const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon({ size, color, style, ...props }, ref) {
    const mergedStyle: Record<string, string | number> = {
      ...styleToObject(baseStyle),
      ...(size !== undefined ? { fontSize: toCssSize(size) } : {}),
      ...(color ? { color } : {}),
      ...styleToObject(style),
    };

    return createElement('svg', {
      ...svgAttrs,
      ...props,
      ref,
      style: mergedStyle as CSSProperties,
      dangerouslySetInnerHTML: { __html: inner },
    });
  });

  Icon.displayName = displayName;
  return Icon;
}
