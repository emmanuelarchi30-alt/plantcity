import { useState, useEffect, type FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch';
import { eventService } from '../../api/eventService';
import { categoryService } from '../../api/categoryService';
import type { CreateEventDto } from '../../types';
import { toast } from '../../utils/toast';
import './EventFormPage.css';

export function EventFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState<CreateEventDto>({
    name: '',
    description: '',
    date: '',
    location: '',
    price: 0,
    capacity: 0,
    categoryId: '',
    images: [],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: event, isLoading: eventLoading } = useFetch(
    () => eventService.getById(id!),
    [id]
  );

  const { data: categories } = useFetch(
    () => categoryService.getAll(),
    []
  );

  useEffect(() => {
    if (event) {
      const eventDate = new Date(event.date);
      const formattedDate = eventDate.toISOString().slice(0, 16);

      setFormData({
        name: event.name,
        description: event.description,
        date: formattedDate,
        location: event.location,
        price: event.price,
        capacity: event.capacity,
        categoryId: event.categoryId,
        images: event.images?.map((image) => image.url) ?? [],
      });
    }
  }, [event]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'El nombre es obligatorio';
    else if (formData.name.trim().length < 3) newErrors.name = 'Mínimo 3 caracteres';
    if (!formData.description.trim()) newErrors.description = 'La descripción es obligatoria';
    else if (formData.description.trim().length < 20) newErrors.description = 'Mínimo 20 caracteres';
    if (!formData.date) newErrors.date = 'La fecha es obligatoria';
    if (!formData.location.trim()) newErrors.location = 'El lugar es obligatorio';
    if (formData.price < 0) newErrors.price = 'El precio no puede ser negativo';
    if (!formData.categoryId) newErrors.categoryId = 'Debes seleccionar una categoría';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: keyof CreateEventDto, value: string | number | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        capacity: Number(formData.capacity || 0),
        images: formData.images?.filter(Boolean) ?? [],
      };
      if (isEditing && id) {
        await eventService.update(id, payload);
        toast.success('Evento actualizado');
      } else {
        await eventService.create(payload);
        toast.success('Evento creado');
      }
      navigate('/admin/events');
    } catch (err: unknown) {
      const error = err as { response?: { status: number; data?: { message: string } } };
      if (error.response?.status === 400) {
        setErrors({ form: error.response.data?.message || 'Datos inválidos' });
      } else if (error.response?.status === 403) {
        setErrors({ form: 'No tienes permisos para realizar esta acción' });
      } else {
        setErrors({ form: 'Error al guardar. Intenta de nuevo.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isEditing && eventLoading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Cargando evento...</p>
      </div>
    );
  }

  return (
    <div className="event-form-page">
      <header className="form-header">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => navigate('/admin/events')}
          aria-label="Volver"
        >
          <span className="material-symbols-outlined icon">arrow_back</span>
          Volver
        </button>
        <div>
          <h1 className="form-title">{isEditing ? 'Editar evento' : 'Nuevo evento'}</h1>
          <p className="form-subtitle">
            {isEditing
              ? 'Modifica los datos del evento'
              : 'Crea un nuevo evento para la comunidad'}
          </p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="form-card" noValidate>
        {errors.form && (
          <div className="form-error" role="alert">
            {errors.form}
          </div>
        )}

        <div className="form-grid">
          <div className="input-group">
            <label htmlFor="name" className="input-label">Nombre *</label>
            <input
              type="text"
              id="name"
              className={`input-field ${errors.name ? 'input-error' : ''}`}
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Ej: Concierto de Rock, Taller de Pintura..."
              disabled={isSubmitting}
              maxLength={150}
              aria-invalid={errors.name ? 'true' : 'false'}
              aria-describedby={errors.name ? 'name-error' : undefined}
            />
            {errors.name && (
              <span id="name-error" className="error-message" role="alert">
                {errors.name}
              </span>
            )}
          </div>

          <div className="input-group">
            <label htmlFor="categoryId" className="input-label">Categoría *</label>
            <select
              id="categoryId"
              className={`input-field ${errors.categoryId ? 'input-error' : ''}`}
              value={formData.categoryId}
              onChange={(e) => handleChange('categoryId', e.target.value)}
              disabled={isSubmitting}
              aria-invalid={errors.categoryId ? 'true' : 'false'}
              aria-describedby={errors.categoryId ? 'category-error' : undefined}
            >
              <option value="">Selecciona una categoría</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <span id="category-error" className="error-message" role="alert">
                {errors.categoryId}
              </span>
            )}
          </div>
        </div>

        <div className="input-group">
          <label htmlFor="description" className="input-label">Descripción *</label>
          <textarea
            id="description"
            className={`input-field ${errors.description ? 'input-error' : ''}`}
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Describe el evento con detalle: qué se hará, quiénes participan, qué incluye..."
            rows={5}
            disabled={isSubmitting}
            maxLength={2000}
            aria-invalid={errors.description ? 'true' : 'false'}
            aria-describedby={errors.description ? 'description-error' : undefined}
          />
          {errors.description && (
            <span id="description-error" className="error-message" role="alert">
              {errors.description}
            </span>
          )}
        </div>

        <div className="form-grid">
          <div className="input-group">
            <label htmlFor="date" className="input-label">Fecha y hora *</label>
            <input
              type="datetime-local"
              id="date"
              className={`input-field ${errors.date ? 'input-error' : ''}`}
              value={formData.date}
              onChange={(e) => handleChange('date', e.target.value)}
              disabled={isSubmitting}
              aria-invalid={errors.date ? 'true' : 'false'}
              aria-describedby={errors.date ? 'date-error' : undefined}
            />
            {errors.date && (
              <span id="date-error" className="error-message" role="alert">
                {errors.date}
              </span>
            )}
          </div>

          <div className="input-group">
            <label htmlFor="location" className="input-label">Lugar *</label>
            <input
              type="text"
              id="location"
              className={`input-field ${errors.location ? 'input-error' : ''}`}
              value={formData.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="Ej: Teatro Municipal, Parque Central, Online..."
              disabled={isSubmitting}
              maxLength={200}
              aria-invalid={errors.location ? 'true' : 'false'}
              aria-describedby={errors.location ? 'location-error' : undefined}
            />
            {errors.location && (
              <span id="location-error" className="error-message" role="alert">
                {errors.location}
              </span>
            )}
          </div>
        </div>

        <div className="form-grid">
          <div className="input-group">
            <label htmlFor="price" className="input-label">Precio *</label>
            <input
              type="number"
              id="price"
              className={`input-field ${errors.price ? 'input-error' : ''}`}
              value={formData.price}
              onChange={(e) => handleChange('price', Number(e.target.value))}
              placeholder="0"
              min="0"
              step="1"
              disabled={isSubmitting}
              aria-invalid={errors.price ? 'true' : 'false'}
              aria-describedby={errors.price ? 'price-error' : undefined}
            />
            {errors.price && (
              <span id="price-error" className="error-message" role="alert">
                {errors.price}
              </span>
            )}
          </div>

          <div className="input-group">
            <label htmlFor="images" className="input-label">URLs de imagen (opcional)</label>
            <input
              type="url"
              id="images"
              className="input-field"
              value={formData.images?.[0] || ''}
              onChange={(e) => handleChange('images', [e.target.value])}
              placeholder="https://ejemplo.com/imagen.jpg"
              disabled={isSubmitting}
            />
            <p className="input-hint">Deja vacío para usar imagen por defecto</p>
          </div>
        </div>

        {formData.images?.[0] && (
          <div className="image-preview">
            <img src={formData.images[0]} alt="Vista previa" />
            <p>Vista previa de la imagen</p>
          </div>
        )}

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/admin/events')}
            disabled={isSubmitting}
          >
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <span className="loading-spinner-sm"></span>
                Guardando...
              </>
            ) : isEditing ? (
              'Actualizar'
            ) : (
              'Crear'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}