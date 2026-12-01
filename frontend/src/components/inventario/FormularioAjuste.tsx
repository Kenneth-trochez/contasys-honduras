import { useFormularioAjuste } from '../../hooks/useFormularioAjuste';
import type { ValoresAjuste } from '../../types/inventario';
import { MAX_MOTIVO } from '../../utils/inventario';
import Alerta from '../Alerta';
import CampoFormulario from '../CampoFormulario';
import CampoTexto from '../CampoTexto';
import SelectProducto from './SelectProducto';

const FormularioAjuste = () => {
  const formulario = useFormularioAjuste();
  const { valores, cambiar, errorCampo, productoSeleccionado } = formulario;

  const errorDe = (campo: keyof ValoresAjuste) =>
    errorCampo?.campo === campo ? errorCampo.mensaje : undefined;

  return (
    <form onSubmit={formulario.enviar} noValidate>
      <Alerta variante="danger" mensaje={formulario.error} />
      <Alerta variante="success" mensaje={formulario.exito} />

      <CampoFormulario
        id="ajuste-producto"
        etiqueta="Producto"
        error={errorDe('idProducto')}
        ayuda={productoSeleccionado && `Stock actual: ${productoSeleccionado.stockActual}`}
      >
        <SelectProducto
          id="ajuste-producto"
          productos={formulario.productos}
          cargando={formulario.cargandoProductos}
          valor={valores.idProducto}
          onChange={(valor) => cambiar('idProducto', valor)}
          invalido={Boolean(errorDe('idProducto'))}
        />
      </CampoFormulario>

      <CampoTexto
        id="ajuste-cantidad"
        etiqueta="Cantidad"
        type="number"
        step="0.01"
        valor={valores.cantidad}
        onChange={(valor) => cambiar('cantidad', valor)}
        ayuda="Puede ser positiva o negativa, pero no puede dejar el stock en negativo."
        error={errorDe('cantidad')}
      />

      <CampoTexto
        id="ajuste-motivo"
        etiqueta="Motivo (opcional)"
        maxLength={MAX_MOTIVO}
        valor={valores.motivo}
        onChange={(valor) => cambiar('motivo', valor)}
        error={errorDe('motivo')}
      />

      <button
        type="submit"
        className="btn btn-primary"
        disabled={formulario.enviando || formulario.cargandoProductos}
      >
        {formulario.enviando && <span className="spinner-border spinner-border-sm me-2" />}
        {formulario.enviando ? 'Registrando...' : 'Registrar ajuste'}
      </button>
    </form>
  );
};

export default FormularioAjuste;
