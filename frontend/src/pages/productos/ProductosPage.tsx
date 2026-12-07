import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { cambiarEstadoProducto } from '../../api/productos';
import Alerta from '../../components/Alerta';
import ConfirmarDialogo from '../../components/ConfirmarDialogo';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import FiltrosProductos from '../../components/productos/FiltrosProductos';
import TablaProductos from '../../components/productos/TablaProductos';
import { useAuth } from '../../context/AuthContext';
import { useCatalogoProductos } from '../../hooks/useCatalogoProductos';
import { useDebounce } from '../../hooks/useDebounce';
import type { EstadoProducto, Producto } from '../../types/productos';
import { mensajeDeError } from '../../utils/inventario';
import { puedeGestionarProductos } from '../../utils/sesion';

const ProductosPage = () => {
  const { usuario } = useAuth();
  const puedeGestionar = puedeGestionarProductos(usuario);
  // Mensaje de éxito que deja el formulario al guardar.
  const exito = (useLocation().state as { exito?: string } | null)?.exito ?? '';

  const [busqueda, setBusqueda] = useState('');
  const [estado, setEstado] = useState<EstadoProducto | ''>('');
  const q = useDebounce(busqueda.trim());
  const { productos, cargando, error, recargar } = useCatalogoProductos({ q, estado });

  const [porCambiar, setPorCambiar] = useState<Producto | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [errorEstado, setErrorEstado] = useState('');
  const [mensajeEstado, setMensajeEstado] = useState('');

  const desactivando = porCambiar?.estado === 'Activo';

  const confirmarCambio = async () => {
    if (!porCambiar) return;
    const nuevo: EstadoProducto = desactivando ? 'Inactivo' : 'Activo';
    setProcesando(true);
    setErrorEstado('');
    setMensajeEstado('');
    try {
      await cambiarEstadoProducto(porCambiar.idProducto, nuevo);
      setMensajeEstado(`${porCambiar.nombreProducto} ahora está ${nuevo}.`);
      recargar();
    } catch (e) {
      setErrorEstado(mensajeDeError(e, 'No se pudo cambiar el estado.'));
    } finally {
      setProcesando(false);
      setPorCambiar(null);
    }
  };

  return (
    <>
      <EncabezadoPagina titulo="Productos" descripcion="Catálogo de productos del inventario." />

      <div className="app-content pt-3">
        <div className="container-fluid">
          <div className="card card-primary card-outline">
            <div className="card-header d-flex align-items-center">
              <h3 className="card-title mb-0">Catálogo</h3>
              {puedeGestionar && (
                <Link to="/productos/nuevo" className="btn btn-primary btn-sm ms-auto">
                  <i className="bi bi-plus-lg me-1" />
                  Nuevo producto
                </Link>
              )}
            </div>

            <div className="card-body">
              <FiltrosProductos
                busqueda={busqueda}
                estado={estado}
                onCambiarBusqueda={setBusqueda}
                onCambiarEstado={setEstado}
              />
              <Alerta variante="success" mensaje={mensajeEstado || exito} />
              <Alerta variante="danger" mensaje={error || errorEstado} />
              <TablaProductos
                productos={productos}
                cargando={cargando}
                puedeGestionar={puedeGestionar}
                onCambiarEstado={setPorCambiar}
              />
            </div>
          </div>
        </div>
      </div>

      <ConfirmarDialogo
        abierto={porCambiar !== null}
        titulo={desactivando ? 'Desactivar producto' : 'Activar producto'}
        textoConfirmar={desactivando ? 'Desactivar' : 'Activar'}
        variante={desactivando ? 'danger' : 'primary'}
        procesando={procesando}
        onConfirmar={confirmarCambio}
        onCancelar={() => setPorCambiar(null)}
      >
        ¿Seguro que quieres {desactivando ? 'desactivar' : 'activar'} <strong>{porCambiar?.nombreProducto}</strong>?
        {desactivando && ' No se podrán registrar movimientos de inventario sobre él.'}
      </ConfirmarDialogo>
    </>
  );
};

export default ProductosPage;
