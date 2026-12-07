interface Props {
  variante: 'danger' | 'success' | 'warning';
  mensaje: string;
  // Lista de detalles (p. ej. las validaciones que devuelve el servidor).
  detalles?: string[];
}

// No dibuja nada si no hay mensaje.
const Alerta = ({ variante, mensaje, detalles = [] }: Props) =>
  mensaje ? (
    <div className={`alert alert-${variante}`} role={variante === 'success' ? 'status' : 'alert'}>
      {mensaje}
      {detalles.length > 0 && (
        <ul className="mb-0 mt-1">
          {detalles.map((detalle) => (
            <li key={detalle}>{detalle}</li>
          ))}
        </ul>
      )}
    </div>
  ) : null;

export default Alerta;
