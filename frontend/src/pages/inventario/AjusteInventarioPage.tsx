import Alerta from '../../components/Alerta';
import EncabezadoPagina from '../../components/EncabezadoPagina';
import FormularioAjuste from '../../components/inventario/FormularioAjuste';
import { useAuth } from '../../context/AuthContext';
import { puedeAjustarInventario } from '../../utils/sesion';

const AjusteInventarioPage = () => {
  const { usuario } = useAuth();

  return (
    <>
      <EncabezadoPagina titulo="Ajuste de inventario" descripcion="Corrige el stock de un producto." />

      <div className="app-content pt-3">
        <div className="container-fluid">
          {puedeAjustarInventario(usuario) ? (
            <div className="row">
              <div className="col-xl-6 col-lg-8">
                <div className="card card-primary card-outline">
                  <div className="card-body">
                    <FormularioAjuste />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <Alerta variante="warning" mensaje="Tu rol no tiene permiso para ajustar el inventario." />
          )}
        </div>
      </div>
    </>
  );
};

export default AjusteInventarioPage;
