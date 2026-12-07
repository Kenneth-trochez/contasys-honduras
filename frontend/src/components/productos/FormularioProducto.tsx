import { Link } from 'react-router-dom';

import { useFormularioProducto } from '../../hooks/useFormularioProducto';
import { MAX_CODIGO, MAX_DESCRIPCION, MAX_NOMBRE, urlImagen } from '../../utils/productos';
import Alerta from '../Alerta';
import CampoTexto from '../CampoTexto';
import SelectorImagen from './SelectorImagen';

const FormularioProducto = ({ idProducto }: { idProducto?: string }) => {
  const f = useFormularioProducto(idProducto);

  if (f.cargando) {
    return (
      <div className="text-center py-4">
        <span className="spinner-border spinner-border-sm me-2" />
        Cargando producto...
      </div>
    );
  }
  // En edición, si no se pudo cargar el producto no hay nada que editar.
  if (!f.esCreacion && !f.producto) {
    return <Alerta variante="danger" mensaje={f.error || 'Producto no encontrado.'} />;
  }

  return (
    <form onSubmit={f.enviar} noValidate>
      <Alerta variante="danger" mensaje={f.error} detalles={f.detalles} />

      <div className="row">
        <div className="col-md-4">
          <CampoTexto
            id="producto-codigo"
            etiqueta="Código"
            maxLength={MAX_CODIGO}
            valor={f.valores.codigoProducto}
            onChange={(v) => f.cambiar('codigoProducto', v)}
            // El código es la identidad del producto: solo se escribe al crear.
            disabled={!f.esCreacion}
            ayuda={f.esCreacion ? undefined : 'El código no se puede cambiar.'}
            error={f.errores.codigoProducto}
          />
        </div>
        <div className="col-md-8">
          <CampoTexto
            id="producto-nombre"
            etiqueta="Nombre"
            maxLength={MAX_NOMBRE}
            valor={f.valores.nombreProducto}
            onChange={(v) => f.cambiar('nombreProducto', v)}
            error={f.errores.nombreProducto}
          />
        </div>
      </div>

      <CampoTexto
        id="producto-descripcion"
        etiqueta="Descripción (opcional)"
        maxLength={MAX_DESCRIPCION}
        valor={f.valores.descripcion}
        onChange={(v) => f.cambiar('descripcion', v)}
        error={f.errores.descripcion}
      />

      <div className="row">
        <div className="col-md-4">
          <CampoTexto
            id="producto-precio-compra"
            etiqueta="Precio de compra"
            type="number"
            step="0.01"
            min="0"
            valor={f.valores.precioCompra}
            onChange={(v) => f.cambiar('precioCompra', v)}
            error={f.errores.precioCompra}
          />
        </div>
        <div className="col-md-4">
          <CampoTexto
            id="producto-precio-venta"
            etiqueta="Precio de venta"
            type="number"
            step="0.01"
            min="0"
            valor={f.valores.precioVenta}
            onChange={(v) => f.cambiar('precioVenta', v)}
            ayuda="Debe ser mayor que 0."
            error={f.errores.precioVenta}
          />
        </div>
        <div className="col-md-4">
          <CampoTexto
            id="producto-stock-minimo"
            etiqueta="Stock mínimo"
            type="number"
            step="0.01"
            min="0"
            valor={f.valores.stockMinimo}
            onChange={(v) => f.cambiar('stockMinimo', v)}
            error={f.errores.stockMinimo}
          />
        </div>
      </div>

      {f.producto && (
        <p className="text-body-secondary">
          Stock actual: <strong>{f.producto.stockActual}</strong>. Solo cambia con movimientos de inventario.
        </p>
      )}

      <SelectorImagen
        urlActual={urlImagen(f.producto?.imagen ?? null)}
        archivo={f.archivo}
        error={f.errores.imagen}
        onSeleccionar={f.seleccionarImagen}
      />

      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={f.enviando}>
          {f.enviando && <span className="spinner-border spinner-border-sm me-2" />}
          {f.enviando ? 'Guardando...' : 'Guardar'}
        </button>
        <Link to="/productos" className="btn btn-outline-secondary">
          Cancelar
        </Link>
      </div>
    </form>
  );
};

export default FormularioProducto;
