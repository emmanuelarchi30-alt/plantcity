import { Link } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch';
import { categoryService } from '../../api/categoryService';
import { toast } from '../../utils/toast';
import './AdminCategoriesPage.css';

export function AdminCategoriesPage() {
  const { data: categories, isLoading, error, refetch } = useFetch(
    () => categoryService.getAll(),
    []
  );

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`¿Eliminar la categoría "${name}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    try {
      await categoryService.delete(id);
      toast.success('Categoría eliminada');
      refetch();
    } catch (err: unknown) {
      const error = err as { response?: { status: number; data?: { message: string } } };
      if (error.response?.status === 403) {
        toast.error('No tienes permisos para eliminar categorías');
      } else {
        toast.error(error.response?.data?.message || 'Error al eliminar categoría');
      }
    }
  };

  if (isLoading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Cargando categorías...</p>
      </div>
    );
  }

  return (
    <div className="admin-categories-page">
      <header className="admin-header">
        <div className="admin-header-content">
          <div>
            <h1 className="admin-title">Gestión de Categorías</h1>
            <p className="admin-subtitle">Crea, edita y elimina categorías de eventos</p>
          </div>
          <Link to="/admin/categories/new" className="btn btn-primary">
            + Nueva categoría
          </Link>
        </div>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          <span className="material-symbols-outlined icon">warning</span>
          <span>{error}</span>
          <button type="button" className="btn btn-sm btn-outline" onClick={refetch}>
            Reintentar
          </button>
        </div>
      )}

      <div className="admin-table-container">
        <table className="admin-table" role="grid">
          <thead>
            <tr>
              <th scope="col">Imagen</th>
              <th scope="col">Nombre</th>
              <th scope="col">Descripción</th>
              <th scope="col">Eventos</th>
              <th scope="col">Creada</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {categories?.map((category) => (
              <tr key={category.id}>
                <td>
                  <div className="table-image">
                    <img
                      src={category.imageUrl || '/placeholder.svg'}
                      alt=""
                      className="table-img"
                      loading="lazy"
                    />
                  </div>
                </td>
                <td>
                  <span className="table-name">{category.name}</span>
                </td>
                <td>
                  <span className="table-description">{category.description}</span>
                </td>
                <td>
                  <span className="table-count">{category.events?.length || 0}</span>
                </td>
                <td>
                  <time className="table-date">{formatDate(category.createdAt)}</time>
                </td>
                <td>
                  <div className="table-actions">
                    <Link
                      to={`/admin/categories/${category.id}/edit`}
                      className="btn btn-sm btn-outline"
                      aria-label={`Editar ${category.name}`}
                    >
                      Editar
                    </Link>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(category.id, category.name)}
                      aria-label={`Eliminar ${category.name}`}
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {categories && categories.length === 0 && !isLoading && (
          <div className="admin-empty">
            <p>No hay categorías creadas</p>
            <Link to="/admin/categories/new" className="btn btn-primary">
              Crear la primera categoría
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}