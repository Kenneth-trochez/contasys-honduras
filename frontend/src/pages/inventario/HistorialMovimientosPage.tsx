import { useState } from 'react';

import Alerta from '../../components/Alerta';
import FiltrosMovimientos from '../../components/inventario/FiltrosMovimientos';
import TablaMovimientos from '../../components/inventario/TablaMovimientos';
import { useMovimientos } from '../../hooks/useMovimientos';
import { useProductos } from '../../hooks/useProductos';
import type { TipoMovimiento } from '../../types/inventario';

const HistorialMovimientosPage = () => {
  const [idProducto, setIdProducto] = useState('');
  const [tipo, setTipo] = useState<TipoMovimiento | ''>('');
  const { productos, cargando: cargandoProductos, error: errorProductos } = useProductos();
  const { movimientos, cargando, error } = useMovimientos({
    idProducto: idProducto ? Number(idProducto) : undefined,
    tipo: tipo || undefined,
  });

  return (
    <div className="card card-primary card-outline">
      <div className="card-header">
        <h3 className="card-title">Historial de movimientos</h3>
      </div>

      <div className="card-body">
        <FiltrosMovimientos
          productos={productos}
          cargandoProductos={cargandoProductos}
          idProducto={idProducto}
          tipo={tipo}
          onCambiarProducto={setIdProducto}
          onCambiarTipo={setTipo}
        />
        <Alerta variante="danger" mensaje={error || errorProductos} />
        <TablaMovimientos movimientos={movimientos} cargando={cargando} />
      </div>
    </div>
  );
};

export default HistorialMovimientosPage;
