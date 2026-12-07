import { useLocation, useParams } from 'react-router-dom';

import Alerta from '../../components/Alerta';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import FormularioProducto from '../../components/productos/FormularioProducto';
import { useAuth } from '../../context/AuthContext';
import { puedeGestionarProductos } from '../../utils/sesion';

const ProductoFormPage = () => {
  const { id } = useParams<{ id: string }>();
  const { usuario } = useAuth();
  // Aviso que deja el formulario si el producto se guardó pero la imagen falló.
  const aviso = (useLocation().state as { aviso?: string } | null)?.aviso ?? '';

  return (
    <>
      <EncabezadoPagina
        titulo={id ? 'Editar producto' : 'Nuevo producto'}
        descripcion="El stock no se edita aquí: cambia solo con movimientos de inventario."
      />

      <div className="app-content pt-3">
        <div className="container-fluid">
          {puedeGestionarProductos(usuario) ? (
            <div className="row">
              <div className="col-xl-8 col-lg-10">
                <div className="card card-primary card-outline">
                  <div className="card-body">
                    <Alerta variante="warning" mensaje={aviso} />
                    {/* La key reinicia el formulario al pasar de un producto a otro. */}
                    <FormularioProducto key={id ?? 'nuevo'} idProducto={id} />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <Alerta variante="warning" mensaje="Tu rol no tiene permiso para crear o editar productos." />
          )}
        </div>
      </div>
    </>
  );
};

export default ProductoFormPage;
