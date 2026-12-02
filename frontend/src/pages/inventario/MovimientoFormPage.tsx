import Alerta from '../../components/Alerta';
import FormularioMovimiento from '../../components/inventario/FormularioMovimiento';
import { useAuth } from '../../context/AuthContext';
import type { TipoMovimiento } from '../../types/inventario';
import { puedeRegistrarMovimientos } from '../../utils/sesion';

const TITULO: Record<TipoMovimiento, string> = {
  Entrada: 'Registrar entrada',
  Salida: 'Registrar salida',
  Ajuste: 'Registrar ajuste',
};

const MovimientoFormPage = ({ tipo }: { tipo: TipoMovimiento }) => {
  const { usuario } = useAuth();

  if (!puedeRegistrarMovimientos(usuario)) {
    return <Alerta variante="warning" mensaje="Tu rol no tiene permiso para registrar movimientos de inventario." />;
  }

  return (
    <div className="row">
      <div className="col-xl-6 col-lg-8">
        <div className="card card-primary card-outline">
          <div className="card-header">
            <h3 className="card-title">{TITULO[tipo]}</h3>
          </div>
          <div className="card-body">
            <FormularioMovimiento tipo={tipo} textoBoton={TITULO[tipo]} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovimientoFormPage;
