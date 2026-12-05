import { useEffect, useMemo } from 'react';

import { MAX_IMAGEN_MB } from '../../utils/productos';
import CampoFormulario from '../CampoFormulario';
import ImagenProducto from './ImagenProducto';

interface Props {
  // Imagen que el producto ya tiene guardada (URL completa) o null.
  urlActual: string | null;
  archivo: File | null;
  error?: string;
  onSeleccionar: (archivo: File | null) => void;
}

const SelectorImagen = ({ urlActual, archivo, error, onSeleccionar }: Props) => {
  const vistaPrevia = useMemo(() => (archivo ? URL.createObjectURL(archivo) : null), [archivo]);

  useEffect(
    () => () => {
      if (vistaPrevia) URL.revokeObjectURL(vistaPrevia);
    },
    [vistaPrevia],
  );

  return (
    <CampoFormulario
      id="producto-imagen"
      etiqueta={urlActual ? 'Reemplazar imagen' : 'Imagen'}
      error={error}
      ayuda={`JPEG o PNG, máximo ${MAX_IMAGEN_MB} MB. Se guarda al presionar "Guardar".`}
    >
      <div className="d-flex flex-column flex-sm-row align-items-start gap-3">
        <ImagenProducto url={vistaPrevia ?? urlActual} alt="Vista previa" tamano={112} />
        <input
          id="producto-imagen"
          type="file"
          accept="image/jpeg,image/png"
          className={`form-control w-auto mw-100 ${error ? 'is-invalid' : ''}`}
          onChange={(e) => onSeleccionar(e.target.files?.[0] ?? null)}
          aria-invalid={Boolean(error)}
        />
      </div>
    </CampoFormulario>
  );
};

export default SelectorImagen;
