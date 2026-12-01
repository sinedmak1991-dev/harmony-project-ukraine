interface LogoProps {
  /** 'light' для світлої шапки сайту, 'dark' для темного футера */
  variant?: 'light' | 'dark';
  className?: string;
}

const withBase = (fileName: string) =>
  `${import.meta.env.BASE_URL}${fileName.replace(/^\/+/, '')}`;

/**
 * Офіційний прозорий PNG-логотип «The Harmony Project for Ukraine» (1 в 1):
 * — у світлій шапці використовує /logo-header.png
 * — у темно-зеленому футері використовує /logo-footer.png зі світлою емблемою
 */
export function Logo({ variant = 'light', className = '' }: LogoProps) {
  const isDark = variant === 'dark';
  const src = withBase(isDark ? 'logo-footer.png' : 'logo-header.png');

  return (
    <img
      src={src}
      alt="The Harmony Project for Ukraine"
      width={817}
      height={400}
      loading="eager"
      decoding="sync"
      className={`h-12 md:h-14 w-auto object-contain select-none bg-transparent logo-hover-organic ${className}`}
    />
  );
}
