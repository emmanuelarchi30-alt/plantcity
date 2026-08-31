import { Link } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch';
import { eventService } from '../../api/eventService';
import { categoryService } from '../../api/categoryService';
import { getEventImageUrl, getEventName } from '../../utils/eventDisplay';
import { toast } from '../../utils/toast';
import './AdminEventsPage.css';

export function AdminEventsPage() {
  const { data: events, isLoading: eventsLoading, error: eventsError, refetch } = useFetch(
    () => eventService.getAll(),
    []
  );

  const { data: categories } = useFetch(
    () => categoryService.getAll(),
    []
  );

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`¿Eliminar el evento "${title}"? Esta acción no se puede deshacer.`)) {
      return;
    }

    try {
      await eventService.delete(id);
      toast.success('Evento eliminado');
      refetch();
    } catch (err: unknown) {
      const error = err as { response?: { status: number; data?: { message: string } } };
      if (error.response?.status === 403) {
        toast.error('No tienes permisos para eliminar eventos');
      } else {
        toast.error(error.response?.data?.message || 'Error al eliminar evento');
      }
    }
  };

  const getCategoryName = (categoryId: string) => {
    return categories?.find((c) => c.id === categoryId)?.name || 'Sin categoría';
  };

  if (eventsLoading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Cargando eventos...</p>
      </div>
    );
  }

  return (
    <div className="admin-events-page">
      <header className="admin-header">
        <div className="admin-header-content">
          <div>
            <h1 className="admin-title">Gestión de Eventos</h1>
            <p className="admin-subtitle">Crea, edita y elimina eventos</p>
          </div>
          <Link to="/admin/events/new" className="btn btn-primary">
            + Nuevo evento
          </Link>
        </div>
      </header>

      {eventsError && (
        <div className="error-banner" role="alert">
          <span className="material-symbols-outlined icon">warning</span>
          <span>{eventsError}</span>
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
              <th scope="col">Título</th>
              <th scope="col">Categoría</th>
              <th scope="col">Fecha</th>
              <th scope="col">Lugar</th>
              <th scope="col">Precio</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {events?.map((event) => (
              <tr key={event.id}>
                <td>
                  <div className="table-image">
                    <img
                      src={getEventImageUrl(event)}
                      alt=""
                      className="table-img"
                      loading="lazy"
                    />
                  </div>
                </td>
                <td>
                  <span className="table-title">{getEventName(event)}</span>
                </td>
                <td>
                  <span className="table-category badge badge-primary">
                    {getCategoryName(event.categoryId)}
                  </span>
                </td>
                <td>
                  <time className="table-date">{formatDateTime(event.date)}</time>
                </td>
                <td>
                  <span className="table-location">{event.location}</span>
                </td>
                <td>
                  <span className="table-price">
                    {event.price === 0 ? 'Gratis' : `$${event.price}`}
                  </span>
                </td>
                <td>
                  <div className="table-actions">
                    <Link
                      to={`/admin/events/${event.id}/edit`}
                      className="btn btn-sm btn-outline"
                      aria-label={`Editar ${getEventName(event)}`}
                    >
                      Editar
                    </Link>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(event.id, getEventName(event))}
                      aria-label={`Eliminar ${getEventName(event)}`}
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {events && events.length === 0 && !eventsLoading && (
          <div className="admin-empty">
            <p>No hay eventos creados</p>
            <Link to="/admin/events/new" className="btn btn-primary">
              Crear el primer evento
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}