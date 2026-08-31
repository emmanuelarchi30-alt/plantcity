import { useState, useMemo, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { eventService } from '../api/eventService';
import { categoryService } from '../api/categoryService';
import { SafeImage } from '../components/SafeImage';
import { getEventImageUrl, getEventName } from '../utils/eventDisplay';
import './EventsPage.css';

export function EventsPage() {
  const { data: events, isLoading: eventsLoading, error: eventsError, refetch: refetchEvents } = useFetch(
    () => eventService.getAll(),
    []
  );

  const { data: categories } = useFetch(
    () => categoryService.getAll(),
    []
  );

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | 'all'>('all');

  const filteredEvents = useMemo(() => {
    if (!events) return [];
    return events.filter((event) => {
      const eventName = getEventName(event).toLowerCase();
      const matchesSearch = eventName.includes(searchTerm.toLowerCase()) ||
        event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || event.categoryId === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [events, searchTerm, selectedCategory]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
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
    <div className="events-page">
      <header className="page-header">
        <h1 className="page-title">Eventos</h1>
        <p className="page-subtitle">Descubre y filtra todos los eventos disponibles</p>
      </header>

      <form onSubmit={handleSearch} className="filters-bar" role="search" aria-label="Filtros de eventos">
        <div className="search-input-wrapper">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="search"
            className="search-input"
            placeholder="Buscar por título, descripción, lugar..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Buscar eventos"
          />
        </div>

        <div className="category-filter-wrapper">
          <svg className="filter-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M3 3h18v18H3z" />
            <path d="M7 7h10" />
            <path d="M7 12h10" />
            <path d="M7 17h10" />
          </svg>
          <select
            className="category-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filtrar por categoría"
          >
            <option value="all">Todas las categorías</option>
            {categories?.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>

        {(searchTerm || selectedCategory !== 'all') && (
          <button
            type="button"
            className="btn btn-ghost clear-filters"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('all');
            }}
            aria-label="Limpiar filtros"
          >
            Limpiar filtros
          </button>
        )}
      </form>

      {eventsError && (
        <div className="error-banner" role="alert">
          <span className="material-symbols-outlined icon">warning</span>
          <span>{eventsError}</span>
          <button type="button" className="btn btn-sm btn-outline" onClick={refetchEvents}>
            Reintentar
          </button>
        </div>
      )}

      <div className="results-info">
        <span>{filteredEvents.length} evento{filteredEvents.length !== 1 ? 's' : ''} encontrado{filteredEvents.length !== 1 ? 's' : ''}</span>
      </div>

      {filteredEvents.length > 0 ? (
        <div className="events-grid" role="list">
          {filteredEvents.map((event) => (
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
      ) : (
        <div className="empty-state">
          <div className="empty-icon"><span className="material-symbols-outlined icon-lg">search_off</span></div>
          <h3>No se encontraron eventos</h3>
          <p>
            {searchTerm || selectedCategory !== 'all'
              ? 'Intenta ajustar tus filtros de búsqueda'
              : 'No hay eventos disponibles por el momento'}
          </p>
          {(searchTerm || selectedCategory !== 'all') && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
              }}
            >
              Ver todos los eventos
            </button>
          )}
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