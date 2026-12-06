import { useAuth } from '../../context/AuthContext';

const PerfilPage = () => {
  const { usuario } = useAuth();
  const nombre = usuario?.nombre_completo || 'Usuario';
  const inicial = nombre.trim().charAt(0).toUpperCase() || 'U';

  return (
    <>
      <div className="app-content-header">
        <div className="container-fluid">
          <h3 className="mb-0">Mi perfil</h3>
          <p className="text-body-secondary mb-0 mt-1">Información de la cuenta que utiliza el sistema.</p>
        </div>
      </div>
      <div className="app-content pt-3">
        <div className="container-fluid">
          <div className="row justify-content-center">
            <div className="col-xl-8 col-lg-10">
              <div className="card card-primary card-outline">
                <div className="card-header"><h3 className="card-title">Información del usuario</h3></div>
                <div className="card-body">
                  <div className="d-flex align-items-center gap-3 mb-4">
                    <div className="profile-avatar">{inicial}</div>
                    <div><h4 className="mb-1">{nombre}</h4><span className="badge text-bg-primary">{usuario?.rol?.nombre_rol || 'Sin rol asignado'}</span></div>
                  </div>
                  <div className="table-responsive">
                    <table className="table table-bordered align-middle mb-0"><tbody>
                      <tr><th className="profile-label">Nombre completo</th><td>{nombre}</td></tr>
                      <tr><th className="profile-label">Correo electrónico</th><td className="text-break">{usuario?.email || 'No disponible'}</td></tr>
                      <tr><th className="profile-label">Rol</th><td>{usuario?.rol?.nombre_rol || 'No asignado'}</td></tr>
                      <tr><th className="profile-label">Estado</th><td>{usuario?.estado || 'Sesión autenticada'}</td></tr>
                    </tbody></table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PerfilPage;
