import { useState } from 'react';
import AsientoDetalle from './AsientoDetalle';
import AsientoForm from './AsientoForm';
import { claseEstado, formatearMonto, totalDebe, totalHaber } from './asientosUtil';
import type { Asiento, DatosAsiento, EstadoAsiento } from './asientosUtil';

// DATOS DE PRUEBA: luego se reemplazan por los datos reales del backend
const asientosPrueba: Asiento[] = [
  {
    idAsiento: 1, numeroAsiento: 'AS-0001', fechaAsiento: '2026-11-02', concepto: 'Aporte inicial de capital', estado: 'Publicado',
    detalles: [
      { idDetalleAsiento: 1, idCuenta: 4, codigoCuenta: '1.1.02', nombreCuenta: 'Bancos', debe: 50000, haber: 0 },
      { idDetalleAsiento: 2, idCuenta: 7, codigoCuenta: '3.1.01', nombreCuenta: 'Capital social', debe: 0, haber: 50000 },
    ],
  },
  {
    idAsiento: 2, numeroAsiento: 'AS-0002', fechaAsiento: '2026-11-05', concepto: 'Compra de mercadería al crédito', estado: 'Publicado',
    detalles: [
      { idDetalleAsiento: 3, idCuenta: 9, codigoCuenta: '5.1.01', nombreCuenta: 'Gastos de administración', debe: 12500, haber: 0 },
      { idDetalleAsiento: 4, idCuenta: 6, codigoCuenta: '2.1.01', nombreCuenta: 'Proveedores', debe: 0, haber: 12500 },
    ],
  },
  {
    idAsiento: 3, numeroAsiento: 'AS-0003', fechaAsiento: '2026-11-10', concepto: 'Venta de contado', estado: 'Borrador',
    detalles: [
      { idDetalleAsiento: 5, idCuenta: 3, codigoCuenta: '1.1.01', nombreCuenta: 'Caja general', debe: 8300, haber: 0 },
      { idDetalleAsiento: 6, idCuenta: 8, codigoCuenta: '4.1.01', nombreCuenta: 'Ventas', debe: 0, haber: 8300 },
    ],
  },
  {
    idAsiento: 4, numeroAsiento: 'AS-0004', fechaAsiento: '2026-11-15', concepto: 'Pago de servicios públicos', estado: 'Borrador',
    detalles: [
      { idDetalleAsiento: 7, idCuenta: 9, codigoCuenta: '5.1.01', nombreCuenta: 'Gastos de administración', debe: 2100, haber: 0 },
      { idDetalleAsiento: 8, idCuenta: 3, codigoCuenta: '1.1.01', nombreCuenta: 'Caja general', debe: 0, haber: 2100 },
    ],
  },
  {
    idAsiento: 5, numeroAsiento: 'AS-0005', fechaAsiento: '2026-11-18', concepto: 'Asiento registrado por error', estado: 'Anulado',
    detalles: [
      { idDetalleAsiento: 9, idCuenta: 3, codigoCuenta: '1.1.01', nombreCuenta: 'Caja general', debe: 1500, haber: 0 },
      { idDetalleAsiento: 10, idCuenta: 8, codigoCuenta: '4.1.01', nombreCuenta: 'Ventas', debe: 0, haber: 1500 },
    ],
  },
];

const AsientosPage = () => {
  const [asientos, setAsientos] = useState<Asiento[]>(asientosPrueba);
  const [creando, setCreando] = useState(false);
  const [editando, setEditando] = useState(false);
  const [seleccionadoId, setSeleccionadoId] = useState<number | null>(null);

  const seleccionado = asientos.find((a) => a.idAsiento === seleccionadoId) ?? null;

  const siguienteIdDetalle = () =>
    Math.max(0, ...asientos.flatMap((a) => a.detalles.map((d) => d.idDetalleAsiento))) + 1;

  const cambiarEstado = (idAsiento: number, estado: EstadoAsiento) => {
    setAsientos((prev) => prev.map((a) => (a.idAsiento === idAsiento ? { ...a, estado } : a)));
  };

  const guardarNuevo = (datos: DatosAsiento) => {
    const idAsiento = Math.max(0, ...asientos.map((a) => a.idAsiento)) + 1;
    const primerIdDetalle = siguienteIdDetalle();
    const nuevo: Asiento = {
      idAsiento,
      numeroAsiento: `AS-${String(idAsiento).padStart(4, '0')}`,
      fechaAsiento: datos.fechaAsiento,
      concepto: datos.concepto,
      estado: 'Borrador',
      detalles: datos.detalles.map((d, i) => ({ ...d, idDetalleAsiento: primerIdDetalle + i })),
    };
    setAsientos((prev) => [...prev, nuevo]);
    setCreando(false);
  };

  const guardarEdicion = (idAsiento: number, datos: DatosAsiento) => {
    const primerIdDetalle = siguienteIdDetalle();
    setAsientos((prev) =>
      prev.map((a) =>
        a.idAsiento === idAsiento
          ? {
              ...a,
              fechaAsiento: datos.fechaAsiento,
              concepto: datos.concepto,
              detalles: datos.detalles.map((d, i) => ({ ...d, idDetalleAsiento: primerIdDetalle + i })),
            }
          : a,
      ),
    );
    setEditando(false);
  };

  const enListado = !creando && !editando && seleccionado === null;

  return (
    <>
      <div className="app-content-header">
        <div className="container-fluid d-flex justify-content-between align-items-center">
          <h3 className="mb-0">Asientos contables</h3>
          {enListado && (
            <button type="button" className="btn btn-primary" onClick={() => setCreando(true)}>
              <i className="bi bi-plus-lg me-1" />
              Nuevo asiento
            </button>
          )}
        </div>
      </div>

      <div className="app-content">
        <div className="container-fluid">
          <div className="alert alert-info">
            <i className="bi bi-info-circle me-2" />
            Datos de prueba: los cambios no se guardan y esta pantalla todavía no está conectada al backend.
          </div>

          {creando && <AsientoForm onGuardar={guardarNuevo} onCancelar={() => setCreando(false)} />}

          {editando && seleccionado !== null && (
            <AsientoForm
              asientoInicial={seleccionado}
              onGuardar={(datos) => guardarEdicion(seleccionado.idAsiento, datos)}
              onCancelar={() => setEditando(false)}
            />
          )}

          {!creando && !editando && seleccionado !== null && (
            <AsientoDetalle
              asiento={seleccionado}
              onVolver={() => setSeleccionadoId(null)}
              onEditar={() => setEditando(true)}
              onCambiarEstado={(estado) => cambiarEstado(seleccionado.idAsiento, estado)}
            />
          )}

          {enListado && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Libro diario</h3>
              </div>

              <div className="card-body table-responsive p-0">
                <table className="table table-hover text-nowrap mb-0">
                  <thead>
                    <tr>
                      <th>Número</th>
                      <th>Fecha</th>
                      <th>Concepto</th>
                      <th className="text-end">Total Debe</th>
                      <th className="text-end">Total Haber</th>
                      <th>Estado</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {asientos.map((asiento) => (
                      <tr key={asiento.idAsiento}>
                        <td>{asiento.numeroAsiento}</td>
                        <td>{asiento.fechaAsiento}</td>
                        <td>{asiento.concepto}</td>
                        <td className="text-end">{formatearMonto(totalDebe(asiento))}</td>
                        <td className="text-end">{formatearMonto(totalHaber(asiento))}</td>
                        <td>
                          <span className={`badge ${claseEstado(asiento.estado)}`}>
                            {asiento.estado}
                          </span>
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => setSeleccionadoId(asiento.idAsiento)}
                          >
                            <i className="bi bi-eye me-1" />
                            Ver
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AsientosPage;