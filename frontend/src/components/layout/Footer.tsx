// El año se calcula una vez al cargar la aplicación (no en cada render).
const ANIO_ACTUAL = new Date().getFullYear();

const Footer = () => {
  return (
    <footer className="app-footer">
      <div className="float-end d-none d-sm-inline">
        ContaSys Honduras
      </div>

      <strong>
        Copyright &copy; {ANIO_ACTUAL} ContaSys.
      </strong>

      {' '}Todos los derechos reservados.
    </footer>
  );
};

export default Footer;