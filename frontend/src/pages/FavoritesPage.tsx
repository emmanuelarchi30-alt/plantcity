import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { favoritesService } from '../api/favoritesService';
import { useAuth } from '../context/AuthContext';
import { SafeImage } from '../components/SafeImage';
import { getEventImageUrl, getEventName } from '../utils/eventDisplay';
import { toast } from '../utils/toast';
import './FavoritesPage.css';

export function FavoritesPage() {
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const [isRemoving, setIsRemoving] = useState<string | null>(null);

  const { data: favorites, isLoading, error, refetch } = useFetch(
    () => favoritesService.getAll(),
    [user?.id]
  );

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login', { state: { from: '/favorites' }, replace: true });
    }
  }, [user, authLoading, navigate]);

  const handleRemove = async (eventId: string) => {
    setIsRemoving(eventId);
    try {
      await favoritesService.remove(eventId);
      toast.success('Eliminado de favoritos');
      refetch();
    } catch (err: unknown) {
      const error = err as { response?: { status: number } };
      if (error.response?.status === 404) {
        toast.error('No estaba en favoritos');
        refetch();
      } else {
        toast.error('Error al eliminar de favoritos');
      }
    } finally {
      setIsRemoving(null);
    }
  };

  if (authLoading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Verificando sesión...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="favorites-page">
      <header className="page-header">
        <h1 className="page-title">Mis favoritos</h1>
        <p className="page-subtitle">Eventos que has guardado para no perdértelos</p>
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

      {!error && favorites && favorites.length > 0 && (
        <div className="favorites-grid" role="list">
          {favorites.map((event) => (
            <article key={event.id} className="favorite-card" role="listitem">
              <Link to={`/events/${event.id}`} className="favorite-card-link">
                <div className="favorite-card-image">
                  <SafeImage
                    src={getEventImageUrl(event)}
                    alt={getEventName(event)}
                    className="card-image"
                  />
                  <span className="event-price">{event.price === 0 ? 'Gratis' : `$${event.price}`}</span>
                </div>
                <div className="favorite-card-content">
                  <div className="favorite-card-meta">
                    <span className="event-date"><span className="material-symbols-outlined icon">calendar_month</span> {formatDate(event.date)}</span>
                    <span className="event-location"><span className="material-symbols-outlined icon">location_on</span> {event.location}</span>
                  </div>
                  <h3 className="favorite-card-title">{getEventName(event)}</h3>
                  <p className="favorite-card-description">{event.description}</p>
                </div>
              </Link>
              <button
                className="favorite-remove-btn"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleRemove(event.id);
                }}
                disabled={isRemoving === event.id}
                aria-label="Eliminar de favoritos"
              >
                {isRemoving === event.id ? (
                  <span className="loading-spinner-sm"></span>
                ) : (
                  <span className="material-symbols-outlined icon" aria-hidden="true">close</span>
                )}
              </button>
            </article>
          ))}
        </div>
      )}

      {!error && favorites && favorites.length === 0 && !isLoading && (
        <div className="empty-state">
          <div className="empty-icon"><span className="material-symbols-outlined icon-lg">favorite_border</span></div>
          <h3>No tienes favoritos aún</h3>
          <p>Explora los eventos y marca tus favoritos con el botón del corazón</p>
          <Link to="/events" className="btn btn-primary">
            Descubrir eventos
          </Link>
        </div>
      )}
    </div>
  );
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}