import { useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { categoryService } from '../api/categoryService';
import { SafeImage } from '../components/SafeImage';
import { getEventImageUrl, getEventName } from '../utils/eventDisplay';
import './CategoryDetailPage.css';

export function CategoryDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: category, isLoading, error } = useFetch(
    () => categoryService.getById(id!),
    [id]
  );

  if (isLoading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Cargando categoría...</p>
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="error-page">
        <div className="error-icon"><span className="material-symbols-outlined icon-lg">folder_off</span></div>
        <h2>Categoría no encontrada</h2>
        <p>{error || 'La categoría que buscas no existe.'}</p>
        <a href="/categories" className="btn btn-primary">
          Volver a categorías
        </a>
      </div>
    );
  }

  return (
    <div className="category-detail">
      <header className="category-header">
        <div className="category-hero">
          <SafeImage
            src={category.imageUrl}
            alt={category.name}
            className="category-hero-image"
          />
          <div className="category-hero-overlay">
            <div className="category-hero-content">
              <h1 className="category-title">{category.name}</h1>
              <p className="category-description">{category.description}</p>
              <div className="category-stats">
                <span className="stat">
                  <span className="stat-value">{category.events?.length || 0}</span>
                  <span className="stat-label">Eventos</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="category-events">
        <div className="section-header">
          <h2 className="section-title">Eventos en esta categoría</h2>
        </div>

        {category.events && category.events.length > 0 ? (
          <div className="events-grid" role="list">
            {category.events.map((event) => (
              <article key={event.id} className="event-card" role="listitem">
                <a href={`/events/${event.id}`} className="event-card-link">
                  <div className="event-card-image">
                    <SafeImage
                      src={getEventImageUrl(event)}
                      alt={getEventName(event)}
                      className="card-image"
                    />
                    <span className="event-price">{event.price === 0 ? 'Gratis' : `$${event.price}`}</span>
                  </div>
                  <div className="event-card-content">
                    <div className="event-card-meta">
                      <span className="event-date"><span className="material-symbols-outlined icon">calendar_month</span> {formatDate(event.date)}</span>
                      <span className="event-location"><span className="material-symbols-outlined icon">location_on</span> {event.location}</span>
                    </div>
                    <h3 className="event-card-title">{getEventName(event)}</h3>
                    <p className="event-card-description">{event.description}</p>
                  </div>
                </a>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon"><span className="material-symbols-outlined icon-lg">confirmation_number_off</span></div>
            <h3>No hay eventos en esta categoría</h3>
            <p>Vuelve más tarde para ver nuevos eventos.</p>
          </div>
        )}
      </section>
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