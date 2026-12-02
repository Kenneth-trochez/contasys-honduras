import { useFormularioMovimiento } from '../../hooks/useFormularioMovimiento';
import type { TipoMovimiento } from '../../types/inventario';
import { MAX_MOTIVO } from '../../utils/inventario';
import Alerta from '../Alerta';
import CampoFormulario from '../CampoFormulario';
import CampoTexto from '../CampoTexto';
import SelectProducto from './SelectProducto';

const AYUDA_CANTIDAD: Record<TipoMovimiento, string> = {
  Entrada: 'Debe ser mayor que 0. Se suma al stock.',
  Salida: 'Debe ser mayor que 0 y no puede superar el stock disponible.',
  Ajuste: 'Puede ser positiva o negativa, pero no puede dejar el stock en negativo.',
};

interface Props {
  tipo: TipoMovimiento;
  textoBoton: string;
}

const FormularioMovimiento = ({ tipo, textoBoton }: Props) => {
  const formulario = useFormularioMovimiento(tipo);
  const { valores, cambiar, errorCampo, productoSeleccionado } = formulario;

  const errorDe = (campo: keyof typeof valores) =>
    errorCampo?.campo === campo ? errorCampo.mensaje : undefined;

  return (
    <form onSubmit={formulario.enviar} noValidate>
      <Alerta variante="danger" mensaje={formulario.error} />
      <Alerta variante="success" mensaje={formulario.exito} />

      <CampoFormulario
        id="mov-producto"
        etiqueta="Producto"
        error={errorDe('idProducto')}
        ayuda={productoSeleccionado && `Stock actual: ${productoSeleccionado.stockActual}`}
      >
        <SelectProducto
          id="mov-producto"
          productos={formulario.productos}
          cargando={formulario.cargandoProductos}
          valor={valores.idProducto}
          onChange={(valor) => cambiar('idProducto', valor)}
          textoVacio="Selecciona un producto..."
          etiqueta="Producto"
          invalido={Boolean(errorDe('idProducto'))}
        />
      </CampoFormulario>

      <CampoTexto
        id="mov-cantidad"
        etiqueta="Cantidad"
        type="number"
        step="0.01"
        valor={valores.cantidad}
        onChange={(valor) => cambiar('cantidad', valor)}
        ayuda={AYUDA_CANTIDAD[tipo]}
        error={errorDe('cantidad')}
      />

      <CampoTexto
        id="mov-motivo"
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
        {formulario.enviando ? 'Registrando...' : textoBoton}
      </button>
    </form>
  );
};

export default FormularioMovimiento;
