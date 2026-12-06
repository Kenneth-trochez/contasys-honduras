import { useState } from 'react';

import EncabezadoPagina from '../../components/EncabezadoPagina';
import { REPORTES_DISPONIBLES, type CodigoReporte } from '../../api/reportes';
import ReporteExistencias from './ReporteExistencias';
import ReporteMovimientos from './ReporteMovimientos';
import './reportes.css';

// Solo se listan reportes acordados con un endpoint real (ver api/reportes.ts).
const ReportesPage = () => {
  const [codigo, setCodigo] = useState<CodigoReporte>('existencias');
  const actual = REPORTES_DISPONIBLES.find((r) => r.codigo === codigo) ?? REPORTES_DISPONIBLES[0];

  return (
    <div className="reportes-module">
      <EncabezadoPagina titulo="Reportes" descripcion="Consulta e impresión de reportes del sistema." />

      <div className="app-content">
        <div className="container-fluid">
          <div className="card card-primary card-outline">
            <div className="card-header reportes-cabecera">
              <div className="reportes-selector d-print-none">
                <label className="form-label mb-1" htmlFor="rep-tipo">Tipo de reporte</label>
                <select
                  id="rep-tipo"
                  className="form-select"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value as CodigoReporte)}
                >
                  {REPORTES_DISPONIBLES.map((r) => (
                    <option key={r.codigo} value={r.codigo}>{r.titulo}</option>
                  ))}
                </select>
              </div>
              <div className="reportes-titulo">
                <h3 className="card-title">{actual.titulo}</h3>
                <p className="text-body-secondary small mb-0">{actual.descripcion}</p>
              </div>
              <button type="button" className="btn btn-outline-secondary btn-sm d-print-none" onClick={() => window.print()}>
                <i className="bi bi-printer me-1" aria-hidden="true" />Imprimir
              </button>
            </div>
            <div className="card-body">
              {/* key: cada reporte arranca limpio al cambiar de tipo */}
              {codigo === 'existencias' ? <ReporteExistencias key="existencias" /> : <ReporteMovimientos key="movimientos" />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportesPage;
