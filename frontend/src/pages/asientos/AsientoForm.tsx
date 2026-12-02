import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Asiento, DatosAsiento } from './asientosUtil';

interface CuentaOpcion {
  idCuenta: number;
  codigo: string;
  nombre: string;
}

// DATOS DE PRUEBA: luego vienen de GET /api/cuentas (solo activas con aceptaMovimientos = true)
const cuentasPrueba: CuentaOpcion[] = [
  { idCuenta: 3, codigo: '1.1.01', nombre: 'Caja general' },
  { idCuenta: 4, codigo: '1.1.02', nombre: 'Bancos' },
  { idCuenta: 6, codigo: '2.1.01', nombre: 'Proveedores' },
  { idCuenta: 7, codigo: '3.1.01', nombre: 'Capital social' },
  { idCuenta: 8, codigo: '4.1.01', nombre: 'Ventas' },
  { idCuenta: 9, codigo: '5.1.01', nombre: 'Gastos de administración' },
];

interface Linea {
  clave: number;
  idCuenta: string;
  debe: string;
  haber: string;
}

interface AsientoFormProps {
  asientoInicial?: Asiento;
  onGuardar: (datos: DatosAsiento) => void;
  onCancelar: () => void;
}

const lineaVacia = (clave: number): Linea => ({ clave, idCuenta: '', debe: '', haber: '' });

// Se trabaja en centavos para evitar errores de decimales al comparar Debe y Haber
const aCentavos = (valor: string) => Math.round((parseFloat(valor) || 0) * 100);

const formatear = (centavos: number) =>
  `L ${(centavos / 100).toLocaleString('es-HN', { minimumFractionDigits: 2 })}`;

const AsientoForm = ({ asientoInicial, onGuardar, onCancelar }: AsientoFormProps) => {
  const [fechaAsiento, setFechaAsiento] = useState(
    () => asientoInicial?.fechaAsiento ?? new Date().toISOString().slice(0, 10),
  );
  const [concepto, setConcepto] = useState(asientoInicial?.concepto ?? '');
  const [lineas, setLineas] = useState<Linea[]>(() =>
    asientoInicial
      ? asientoInicial.detalles.map((d, i) => ({
          clave: i + 1,
          idCuenta: String(d.idCuenta),
          debe: d.debe > 0 ? String(d.debe) : '',
          haber: d.haber > 0 ? String(d.haber) : '',
        }))
      : [lineaVacia(1), lineaVacia(2)],
  );
  const [siguienteClave, setSiguienteClave] = useState(
    () => (asientoInicial ? asientoInicial.detalles.length : 2) + 1,
  );

  const totalDebe = lineas.reduce((suma, l) => suma + aCentavos(l.debe), 0);
  const totalHaber = lineas.reduce((suma, l) => suma + aCentavos(l.haber), 0);
  const cuadra = totalDebe === totalHaber && totalDebe > 0;
  const diferencia = Math.abs(totalDebe - totalHaber);

  const datosCompletos = fechaAsiento !== '' && concepto.trim() !== '';
  // Cada línea necesita cuenta y un solo monto (Debe o Haber, no ambos)
  const lineasValidas =
    lineas.length >= 2 &&
    lineas.every((l) => {
      const debe = aCentavos(l.debe);
      const haber = aCentavos(l.haber);
      return l.idCuenta !== '' && debe > 0 !== haber > 0;
    });
  const puedeEnviar = datosCompletos && lineasValidas && cuadra;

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
    if (!puedeEnviar) return;

    onGuardar({
      fechaAsiento,
      concepto: concepto.trim(),
      detalles: lineas.map((l) => {
        const cuenta = cuentasPrueba.find((c) => String(c.idCuenta) === l.idCuenta);
        return {
          idCuenta: Number(l.idCuenta),
          codigoCuenta: cuenta?.codigo ?? '',
          nombreCuenta: cuenta?.nombre ?? '',
          debe: aCentavos(l.debe) / 100,
          haber: aCentavos(l.haber) / 100,
        };
      }),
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
                        {cuentasPrueba.map((cuenta) => (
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

          {(totalDebe > 0 || totalHaber > 0) && !cuadra && (
            <div className="alert alert-warning mt-3 mb-0">
              <i className="bi bi-exclamation-triangle me-2" />
              El asiento no cuadra: la diferencia entre Debe y Haber es {formatear(diferencia)}.
            </div>
          )}
        </div>

        <div className="card-footer d-flex gap-2">
          <button type="submit" className="btn btn-primary" disabled={!puedeEnviar}>
            {asientoInicial ? 'Guardar cambios' : 'Guardar asiento'}
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={onCancelar}>
            Cancelar
          </button>
        </div>
      </div>
    </form>
  );
};

export default AsientoForm;