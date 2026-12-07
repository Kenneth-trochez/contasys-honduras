interface Props {
  titulo: string;
  descripcion?: string;
}

const EncabezadoPagina = ({ titulo, descripcion }: Props) => (
  <div className="app-content-header">
    <div className="container-fluid">
      <h3 className="mb-0">{titulo}</h3>
      {descripcion && <p className="text-body-secondary mb-0 mt-1">{descripcion}</p>}
    </div>
  </div>
);

export default EncabezadoPagina;
