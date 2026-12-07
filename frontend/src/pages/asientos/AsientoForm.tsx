import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Asiento, AsientoInput } from '../../api/asientos';
import type { Cuenta } from '../../api/cuentas';
import { aNumero } from './asientosUtil';

interface Linea {
  clave: number;
  idCuenta: string;
  debe: string;
  haber: string;
}

interface AsientoFormProps {
  asientoInicial?: Asiento;
  // Solo cuentas activas que aceptan movimientos
  cuentas: Cuenta[];
  enviando: boolean;
  onGuardar: (datos: AsientoInput) => void;
  onCancelar: () => void;
}

const lineaVacia = (clave: number): Linea => ({ clave, idCuenta: '', debe: '', haber: '' });

// Fecha local (no UTC) en formato yyyy-mm-dd
const hoy = () => {
  const d = new Date();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mes}-${dia}`;
};

// Se trabaja en centavos para evitar errores de decimales al comparar Debe y Haber
const aCentavos = (valor: string) => Math.round((parseFloat(valor) || 0) * 100);

const formatear = (centavos: number) =>
  `L ${(centavos / 100).toLocaleString('es-HN', { minimumFractionDigits: 2 })}`;

const AsientoForm = ({ asientoInicial, cuentas, enviando, onGuardar, onCancelar }: AsientoFormProps) => {
  const [fechaAsiento, setFechaAsiento] = useState(
    () => asientoInicial?.fechaAsiento.slice(0, 10) ?? hoy(),
  );
  const [concepto, setConcepto] = useState(asientoInicial?.concepto ?? '');
  const [lineas, setLineas] = useState<Linea[]>(() =>
    asientoInicial
      ? asientoInicial.detalles.map((d, i) => {
          const debe = aNumero(d.debe);
          const haber = aNumero(d.haber);
          return {
            clave: i + 1,
            idCuenta: String(d.idCuenta),
            debe: debe > 0 ? String(debe) : '',
            haber: haber > 0 ? String(haber) : '',
          };
        })
      : [lineaVacia(1), lineaVacia(2)],
  );
  const [siguienteClave, setSiguienteClave] = useState(
    () => (asientoInicial ? asientoInicial.detalles.length : 2) + 1,
  );
  const [intentado, setIntentado] = useState(false);

  const totalDebe = lineas.reduce((suma, l) => suma + aCentavos(l.debe), 0);
  const totalHaber = lineas.reduce((suma, l) => suma + aCentavos(l.haber), 0);
  const cuadra = totalDebe === totalHaber && totalDebe > 0;
  const diferencia = Math.abs(totalDebe - totalHaber);

  const datosCompletos = fechaAsiento !== '' && concepto.trim() !== '';
  const cuentaFaltante = lineas.some((l) => l.idCuenta === '');
  const lineaSinMonto = lineas.some((l) => aCentavos(l.debe) === 0 && aCentavos(l.haber) === 0);
  const lineaConAmbosLados = lineas.some((l) => aCentavos(l.debe) > 0 && aCentavos(l.haber) > 0);
  // Cada línea necesita cuenta y un solo monto (Debe o Haber, no ambos)
  const lineasValidas = lineas.length >= 2 && !cuentaFaltante && !lineaSinMonto && !lineaConAmbosLados;
  const puedeEnviar = datosCompletos && lineasValidas && cuadra && !enviando;
  const lineasTocadas = lineas.some((l) => l.idCuenta !== '' || l.debe !== '' || l.haber !== '');
  const mostrarAvisos = lineasTocadas || intentado;

  const actualizarLinea = (clave: number, campo: 'idCuenta' | 'debe' | 'haber', valor: string) => {
    setLineas((prev) => prev.map((l) => (l.clave === clave ? { ...l, [campo]: valor } : l)));
  };

  const agregarLinea = () => {
    setLineas((prev) => [...prev, lineaVacia(siguienteClave)]);
    setSiguienteClave((c) => c + 1);
  };

  const quitarLinea = (clave: number) => {
    setLineas((prev) => (prev.length > 2 ? prev.filter((l) => l.clave !== clave) : prev));
  };

  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    if (!puedeEnviar) {
      setIntentado(true);
      return;
    }

    onGuardar({
      fechaAsiento,
      concepto: concepto.trim(),
      detalles: lineas.map((l) => ({
        idCuenta: Number(l.idCuenta),
        debe: aCentavos(l.debe) / 100,
        haber: aCentavos(l.haber) / 100,
      })),
    });
  };

  return (
    <form onSubmit={enviar} noValidate>
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            {asientoInicial ? `Editar asiento ${asientoInicial.numeroAsiento}` : 'Registrar asiento'}
          </h3>
        </div>

        <div className="card-body">
          {!asientoInicial && (
            <div className="alert alert-secondary">
              <i className="bi bi-info-circle me-2" />
              Al guardar, el asiento se registra con estado Publicado.
            </div>
          )}

          <div className="row g-3 mb-4">
            <div className="col-md-3">
              <label className="form-label" htmlFor="fechaAsiento">Fecha *</label>
              <input
                id="fechaAsiento"
                type="date"
                className="form-control"
                value={fechaAsiento}
                onChange={(e) => setFechaAsiento(e.target.value)}
              />
            </div>
            <div className="col-md-9">
              <label className="form-label" htmlFor="concepto">Concepto *</label>
              <input
                id="concepto"
                type="text"
                className="form-control"
                placeholder="Ej: Compra de mercadería al crédito"
                value={concepto}
                onChange={(e) => setConcepto(e.target.value)}
              />
            </div>
          </div>

          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th style={{ minWidth: 260 }}>Cuenta</th>
                  <th style={{ minWidth: 140 }}>Debe</th>
                  <th style={{ minWidth: 140 }}>Haber</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {lineas.map((linea) => (
                  <tr key={linea.clave}>
                    <td>
                      <select
                        className="form-select"
                        value={linea.idCuenta}
                        onChange={(e) => actualizarLinea(linea.clave, 'idCuenta', e.target.value)}
                      >
                        <option value="">Seleccione una cuenta</option>
                        {cuentas.map((cuenta) => (
                          <option key={cuenta.idCuenta} value={cuenta.idCuenta}>
                            {cuenta.codigo} - {cuenta.nombre}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="form-control"
                        value={linea.debe}
                        onChange={(e) => actualizarLinea(linea.clave, 'debe', e.target.value)}
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        className="form-control"
                        value={linea.haber}
                        onChange={(e) => actualizarLinea(linea.clave, 'haber', e.target.value)}
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => quitarLinea(linea.clave)}
                        disabled={lineas.length <= 2}
                        title="Quitar línea"
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th className="text-end">Totales</th>
                  <th>{formatear(totalDebe)}</th>
                  <th>{formatear(totalHaber)}</th>
                  <th />
                </tr>
              </tfoot>
            </table>
          </div>

          <button type="button" className="btn btn-outline-primary btn-sm" onClick={agregarLinea}>
            <i className="bi bi-plus-lg me-1" />
            Agregar línea
          </button>

          {intentado && !datosCompletos && (
            <div className="alert alert-warning mt-3 mb-0">
              <i className="bi bi-exclamation-triangle me-2" />
              Completa la fecha y el concepto.
            </div>
          )}

          {mostrarAvisos && lineaConAmbosLados && (
            <div className="alert alert-warning mt-3 mb-0">
              <i className="bi bi-exclamation-triangle me-2" />
              Una línea de detalle no puede tener Debe y Haber a la vez.
            </div>
          )}

          {mostrarAvisos && !lineaConAmbosLados && (cuentaFaltante || lineaSinMonto) && (
            <div className="alert alert-warning mt-3 mb-0">
              <i className="bi bi-exclamation-triangle me-2" />
              Selecciona una cuenta y un monto en Debe o en Haber en cada línea.
            </div>
          )}

          {mostrarAvisos && !lineaConAmbosLados && !cuentaFaltante && !lineaSinMonto && (totalDebe > 0 || totalHaber > 0) && !cuadra && (
            <div className="alert alert-warning mt-3 mb-0">
              <i className="bi bi-exclamation-triangle me-2" />
              El asiento no cuadra: la diferencia entre Debe y Haber es {formatear(diferencia)}.
            </div>
          )}
        </div>

        <div className="card-footer d-flex gap-2">
          <button type="submit" className="btn btn-primary" disabled={enviando}>
            {enviando ? 'Guardando...' : asientoInicial ? 'Guardar cambios' : 'Guardar asiento'}
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={onCancelar} disabled={enviando}>
            Cancelar
          </button>
        </div>
      </div>
    </form>
  );
};

export default AsientoForm;