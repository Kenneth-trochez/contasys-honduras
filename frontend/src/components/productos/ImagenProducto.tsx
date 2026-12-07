import { useState } from 'react';

interface Props {
  // URL completa de la imagen, o null si el producto no tiene.
  url: string | null;
  alt: string;
  tamano: number;
}

// Muestra la imagen o un marcador si no hay imagen o no se puede cargar.
const ImagenProducto = ({ url, alt, tamano }: Props) => {
  const [fallo, setFallo] = useState<string | null>(null);

  if (!url || fallo === url) {
    return (
      <div
        className="d-flex align-items-center justify-content-center rounded border bg-body-secondary text-body-secondary flex-shrink-0"
        style={{ width: tamano, height: tamano }}
        role="img"
        aria-label="Sin imagen"
      >
        <i className="bi bi-image" style={{ fontSize: tamano / 2 }} />
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={alt}
      width={tamano}
      height={tamano}
      className="rounded border flex-shrink-0"
      style={{ objectFit: 'cover' }}
      onError={() => setFallo(url)}
    />
  );
};

export default ImagenProducto;
