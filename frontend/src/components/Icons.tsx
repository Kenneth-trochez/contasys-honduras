import type { HTMLAttributes } from 'react';

type IconProps = HTMLAttributes<HTMLElement> & { size?: number; strokeWidth?: number };
function makeIcon(icon: string) {
  return function BootstrapIcon({ size = 16, className = '', ...props }: IconProps) {
    return <i aria-hidden="true" className={`bi ${icon} ${className}`.trim()} style={{ fontSize: size }} {...props} />;
  };
}
export const Search = makeIcon('bi-search');
export const Edit = makeIcon('bi-pencil');
export const EyeOff = makeIcon('bi-eye-slash');
export const Eye = makeIcon('bi-eye');
export const Plus = makeIcon('bi-plus-lg');
export const Save = makeIcon('bi-floppy');
export const ArrowLeft = makeIcon('bi-arrow-left');
export const Building2 = makeIcon('bi-building');
export const Mail = makeIcon('bi-envelope');
export const Phone = makeIcon('bi-telephone');
export const MapPin = makeIcon('bi-geo-alt');
