import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Cuenta, CuentaInput, NaturalezaCuenta, TipoCuenta } from '../../api/cuentas';

const TIPOS: TipoCuenta[] = ['Activo', 'Pasivo', 'Patrimonio', 'Ingreso', 'Gasto'];
const NATURALEZAS: NaturalezaCuenta[] = ['Deudora', 'Acreedora'];

interface Props {
  cuentaInicial?: Cuenta;
  cuentas: Cuenta[]; // todas las cuentas, para elegir la cuenta padre
  enviando: boolean;
  onGuardar: (datos: CuentaInput) => void;
  onCancelar: () => void;
}

const CuentaForm = ({ cuentaInicial, cuentas, enviando, onGuardar, onCancelar }: Props) => {
  const [codigo, setCodigo] = useState(cuentaInicial?.codigo ?? '');
  const [nombre, setNombre] = useState(cuentaInicial?.nombre ?? '');
  const [tipoCuenta, setTipoCuenta] = useState<TipoCuenta>(cuentaInicial?.tipoCuenta ?? 'Activo');
  const [naturaleza, setNaturaleza] = useState<NaturalezaCuenta>(
    cuentaInicial?.naturaleza ?? 'Deudora'
  );
  const [idPadre, setIdPadre] = useState(
    cuentaInicial?.idCuentaPadre ? String(cuentaInicial.idCuentaPadre) : ''
  );
  const [aceptaMovimientos, setAceptaMovimientos] = useState(
    cuentaInicial?.aceptaMovimientos ?? false
  );

  const padre = cuentas.find((c) => String(c.idCuenta) === idPadre);
  // Con padre, el tipo y el nivel salen de él (el backend lo exige)
  const tipoFinal = padre ? padre.tipoCuenta : tipoCuenta;
  const nivel = padre ? padre.nivel + 1 : 1;

  const posiblesPadres = cuentas.filter(
    (c) =>
      c.idCuenta !== cuentaInicial?.idCuenta &&
      ((c.estado === 'Activo' && !c.aceptaMovimientos) || c.idCuenta === cuentaInicial?.idCuentaPadre)
  );

  const valido = codigo.trim() !== '' && nombre.trim() !== '';

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!valido || enviando) return;
    onGuardar({
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      tipoCuenta: tipoFinal,
      naturaleza,
      idCuentaPadre: padre ? padre.idCuenta : null,
      nivel,
      aceptaMovimientos,
    });
  };

  return (
    <form className="card" onSubmit={enviar}>
      <div className="card-header">
        <h3 className="card-title">{cuentaInicial ? 'Editar cuenta' : 'Nueva cuenta'}</h3>
      </div>

      <div className="card-body">
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label" htmlFor="cuenta-codigo">Código *</label>
            <input
              id="cuenta-codigo"
              className="form-control"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              placeholder="Ej: 1.1.01"
            />
          </div>

          <div className="col-md-8">
            <label className="form-label" htmlFor="cuenta-nombre">Nombre *</label>
            <input
              id="cuenta-nombre"
              className="form-control"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Caja general"
            />
          </div>

          <div className="col-md-6">
            <label className="form-label" htmlFor="cuenta-padre">Cuenta padre</label>
            <select
              id="cuenta-padre"
              className="form-select"
              value={idPadre}
              onChange={(e) => setIdPadre(e.target.value)}
            >
              <option value="">Sin cuenta padre (nivel 1)</option>
              {posiblesPadres.map((c) => (
                <option key={c.idCuenta} value={c.idCuenta}>
                  {c.codigo} - {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-2">
            <label className="form-label" htmlFor="cuenta-nivel">Nivel</label>
            <input id="cuenta-nivel" className="form-control" value={nivel} disabled readOnly />
          </div>

          <div className="col-md-4">
            <label className="form-label" htmlFor="cuenta-tipo">Tipo de cuenta *</label>
            <select
              id="cuenta-tipo"
              className="form-select"
              value={tipoFinal}
              onChange={(e) => setTipoCuenta(e.target.value as TipoCuenta)}
              disabled={!!padre}
            >
              {TIPOS.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            {padre && <div className="form-text">Se toma de la cuenta padre.</div>}
          </div>

          <div className="col-md-6">
            <label className="form-label" htmlFor="cuenta-naturaleza">Naturaleza *</label>
            <select
              id="cuenta-naturaleza"
              className="form-select"
              value={naturaleza}
              onChange={(e) => setNaturaleza(e.target.value as NaturalezaCuenta)}
            >
              {NATURALEZAS.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>

          <div className="col-md-6 d-flex align-items-end">
            <div className="form-check">
              <input
                id="cuenta-acepta"
                type="checkbox"
                className="form-check-input"
                checked={aceptaMovimientos}
                onChange={(e) => setAceptaMovimientos(e.target.checked)}
              />
              <label className="form-check-label" htmlFor="cuenta-acepta">
                Acepta movimientos (se puede usar en asientos)
              </label>
            </div>
          </div>
        </div>

        {!cuentaInicial && (
          <p className="text-muted small mt-3 mb-0">
            Al guardar, la cuenta se crea con estado Activo.
          </p>
        )}
      </div>

      <div className="card-footer d-flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={!valido || enviando}>
          {enviando ? 'Guardando...' : 'Guardar'}
        </button>
        <button type="button" className="btn btn-outline-secondary" onClick={onCancelar} disabled={enviando}>
          Cancelar
        </button>
      </div>
    </form>
  );
};

export default CuentaForm;