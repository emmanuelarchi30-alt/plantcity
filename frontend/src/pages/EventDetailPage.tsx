import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { eventService } from '../api/eventService';
import { favoritesService } from '../api/favoritesService';
import { useAuth } from '../context/AuthContext';
import { SafeImage } from '../components/SafeImage';
import { formatCurrencyCOP, getEventMediaItems, getEventName, isVideoUrl } from '../utils/eventDisplay';
import { toast } from '../utils/toast';
import './EventDetailPage.css';

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  const { data: event, isLoading, error } = useFetch(
    () => eventService.getById(id!),
    [id]
  );

  const toggleFavorite = async () => {
    if (!user) {
      toast.warning('Inicia sesión para agregar a favoritos');
      navigate('/login', { state: { from: `/events/${id}` } });
      return;
    }

    if (!event) return;

    setIsToggling(true);
    try {
      if (isFavorite) {
        await favoritesService.remove(event.id);
        setIsFavorite(false);
        toast.success('Eliminado de favoritos');
      } else {
        await favoritesService.add(event.id);
        setIsFavorite(true);
        toast.success('Agregado a favoritos');
      }
    } catch (err: unknown) {
      const error = err as { response?: { status: number } };
      if (error.response?.status === 409) {
        toast.error('Ya estaba en favoritos');
        setIsFavorite(true);
      } else if (error.response?.status === 404) {
        toast.error('No estaba en favoritos');
        setIsFavorite(false);
      } else {
        toast.error('Error al actualizar favoritos');
      }
    } finally {
      setIsToggling(false);
    }
  };

  const handlePayment = async () => {
    if (!user) {
      toast.warning('Inicia sesión para pagar tu entrada');
      navigate('/login', { state: { from: `/events/${id}` } });
      return;
    }

    if (!event) return;

    setIsPaying(true);
    try {
      const amountText = event.price === 0 ? 'acceso gratuito' : formatCurrencyCOP(event.price);
      toast.success(`Compra iniciada: ${amountText}. Tu reserva quedó pendiente de confirmación.`);
      window.setTimeout(() => {
        setIsPaying(false);
      }, 600);
    } catch (error) {
      toast.error('No se pudo iniciar el pago');
      setIsPaying(false);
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

  if (isLoading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Cargando evento...</p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="error-page">
        <div className="error-icon"><span className="material-symbols-outlined icon-lg">sentiment_dissatisfied</span></div>
        <h2>Evento no encontrado</h2>
        <p>{error || 'El evento que buscas no existe o ha sido eliminado.'}</p>
        <button className="btn btn-primary" onClick={() => navigate('/events')}>
          Volver a eventos
        </button>
      </div>
    );
  }

  const mediaItems = getEventMediaItems(event);

  return (
    <article className="event-detail">
      <header className="event-header">
        <div className="event-hero">
          <div className="event-media-gallery">
            {mediaItems.map((mediaUrl, index) => (
              <div key={`${mediaUrl}-${index}`} className={`media-item ${mediaItems.length > 1 ? 'media-item--multiple' : ''}`}>
                {isVideoUrl(mediaUrl) ? (
                  <video src={mediaUrl} className="event-hero-image" controls playsInline preload="metadata" />
                ) : (
                  <SafeImage src={mediaUrl} alt={`${getEventName(event)} ${index + 1}`} className="event-hero-image" />
                )}
              </div>
            ))}
          </div>
          <div className="event-hero-overlay">
            <div className="event-hero-content">
              <span className="event-category-badge badge badge-primary">
                {event.category?.name || 'Sin categoría'}
              </span>
              <h1 className="event-title">{getEventName(event)}</h1>
              <div className="event-meta">
                <span className="meta-item">
                  <span className="material-symbols-outlined meta-icon" aria-hidden="true">calendar_month</span>
                  <span>{formatDateTime(event.date)}</span>
                </span>
                <span className="meta-item">
                  <span className="material-symbols-outlined meta-icon" aria-hidden="true">location_on</span>
                  <span>{event.location}</span>
                </span>
                <span className="meta-item price">
                  <span className="material-symbols-outlined meta-icon" aria-hidden="true">{event.price === 0 ? 'payments' : 'paid'}</span>
                  <span>{event.price === 0 ? 'Gratis' : formatCurrencyCOP(event.price)}</span>
                </span>
              </div>
              <div className="event-actions">
                <button
                  className={`btn ${isFavorite ? 'btn-secondary' : 'btn-primary'}`}
                  onClick={toggleFavorite}
                  disabled={isToggling}
                  aria-pressed={isFavorite}
                >
                  {isToggling ? (
                    <>
                      <span className="loading-spinner-sm"></span>
                      {isFavorite ? 'Eliminando...' : 'Agregando...'}
                    </>
                  ) : isFavorite ? (
                    <>
                      <span className="material-symbols-outlined icon" aria-hidden="true">favorite</span>
                      En favoritos
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined icon" aria-hidden="true">favorite_border</span>
                      Agregar a favoritos
                    </>
                  )}
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handlePayment}
                  disabled={isPaying}
                >
                  {isPaying ? (
                    <>
                      <span className="loading-spinner-sm"></span>
                      Procesando...
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined icon" aria-hidden="true">credit_card</span>
                      {event.price === 0 ? 'Reservar entrada' : 'Pagar ahora'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="event-body">
        <section className="event-description">
          <h2>Descripción detallada</h2>
          <div className="description-content">
            <p>{event.description || 'Este evento aún no tiene descripción detallada.'}</p>
            <p>
              Vive una experiencia única en {event.location}. La cita está programada para el {formatDateTime(event.date)}
              y estará enfocada en conectar a la comunidad con una propuesta cultural, social o recreativa de alto valor.
              Puedes reservar tu entrada con anticipación, guardar el evento en favoritos y planear tu asistencia con tiempo.
            </p>
            <p>
              {event.price === 0
                ? 'Este evento es gratuito, así que no tendrás costos adicionales para asistir.'
                : `El valor de la entrada es ${formatCurrencyCOP(event.price)} y incluye acceso a la programación del evento.`}
            </p>
          </div>
        </section>

        <section className="event-info">
          <h2>Información del evento</h2>
          <dl className="info-list">
            <div className="info-item">
              <dt>Fecha y hora</dt>
              <dd>{formatDateTime(event.date)}</dd>
            </div>
            <div className="info-item">
              <dt>Lugar</dt>
              <dd>{event.location}</dd>
            </div>
            <div className="info-item">
              <dt>Precio</dt>
              <dd>{event.price === 0 ? 'Gratis' : formatCurrencyCOP(event.price)}</dd>
            </div>
            <div className="info-item">
              <dt>Categoría</dt>
              <dd>{event.category?.name || 'Sin categoría'}</dd>
            </div>
            <div className="info-item">
              <dt>Cupo</dt>
              <dd>{event.capacity || 0} personas</dd>
            </div>
            <div className="info-item">
              <dt>Creado</dt>
              <dd>{formatDate(event.createdAt)}</dd>
            </div>
          </dl>
        </section>
      </div>
    </article>
  );
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}