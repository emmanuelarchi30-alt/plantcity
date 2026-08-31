import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { eventService } from '../api/eventService';
import { categoryService } from '../api/categoryService';
import { SafeImage } from '../components/SafeImage';
import { getEventImageUrl, getEventName } from '../utils/eventDisplay';
import './HomePage.css';

export function HomePage() {
  const { data: events, isLoading: eventsLoading, error: eventsError } = useFetch(
    () => eventService.getAll(),
    []
  );

  const { data: categories, isLoading: categoriesLoading } = useFetch(
    () => categoryService.getAll(),
    []
  );

  const featuredEvents = events?.slice(0, 6) || [];
  const featuredCategories = categories?.slice(0, 4) || [];

  if (eventsLoading && categoriesLoading) {
    return (
      <div className="home-loading">
        <div className="loading-spinner"></div>
        <p>Cargando PlanCity...</p>
      </div>
    );
  }

  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            Descubre los mejores <span className="highlight">eventos</span> en tu ciudad
          </h1>
          <p className="hero-subtitle">
            Conciertos, talleres, deportes y más. Encuentra tu próxima experiencia
            y guárdala en tus favoritos.
          </p>
          <div className="hero-actions">
            <Link to="/events" className="btn btn-primary btn-lg">
              Explorar eventos
            </Link>
            <Link to="/categories" className="btn btn-outline btn-lg">
              Ver categorías
            </Link>
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="floating-cards">
            <div className="float-card card-1"><span className="material-symbols-outlined icon-lg">music_note</span></div>
            <div className="float-card card-2"><span className="material-symbols-outlined icon-lg">palette</span></div>
            <div className="float-card card-3"><span className="material-symbols-outlined icon-lg">sports_soccer</span></div>
            <div className="float-card card-4"><span className="material-symbols-outlined icon-lg">theater_comedy</span></div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Próximos eventos</h2>
          <Link to="/events" className="btn btn-ghost">Ver todos</Link>
        </div>

        {eventsError && (
          <div className="error-message" role="alert">
            <span className="material-symbols-outlined icon">warning</span>
            <span>{eventsError}</span>
          </div>
        )}

        {!eventsError && featuredEvents.length > 0 && (
          <div className="events-grid" role="list">
            {featuredEvents.map((event) => (
              <article key={event.id} className="event-card" role="listitem">
                <Link to={`/events/${event.id}`} className="event-card-link">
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
                </Link>
              </article>
            ))}
          </div>
        )}

        {!eventsError && featuredEvents.length === 0 && !eventsLoading && (
          <div className="empty-state">
            <p>No hay eventos disponibles por el momento.</p>
          </div>
        )}
      </section>

      <section className="section">
        <div className="section-header">
          <h2 className="section-title">Categorías populares</h2>
          <Link to="/categories" className="btn btn-ghost">Ver todas</Link>
        </div>

        {featuredCategories.length > 0 && (
          <div className="categories-grid" role="list">
            {featuredCategories.map((category) => (
              <article key={category.id} className="category-card" role="listitem">
                <Link to={`/categories/${category.id}`} className="category-card-link">
                  <div className="category-card-image">
                    <SafeImage
                      src={category.imageUrl}
                      alt={category.name}
                      className="card-image"
                    />
                  </div>
                  <div className="category-card-content">
                    <h3 className="category-card-title">{category.name}</h3>
                    <p className="category-card-description">{category.description}</p>
                    <span className="category-count">
                      {category.events?.length || 0} eventos
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="cta-section">
        <div className="cta-content">
          <h2>¿Eres organizador?</h2>
          <p>Crea y gestiona tus propios eventos con nuestra plataforma de administración.</p>
          <Link to="/login" className="btn btn-primary">
            Acceder al panel
          </Link>
        </div>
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