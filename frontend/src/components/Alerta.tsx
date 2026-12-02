interface Props {
  variante: 'danger' | 'success' | 'warning';
  mensaje: string;
}


const Alerta = ({ variante, mensaje }: Props) =>
  mensaje ? (
    <div className={`alert alert-${variante}`} role={variante === 'success' ? 'status' : 'alert'}>
      {mensaje}
    </div>
  ) : null;

export default Alerta;
