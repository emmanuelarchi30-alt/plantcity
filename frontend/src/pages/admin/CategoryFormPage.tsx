import { useState, useEffect, type FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFetch } from '../../hooks/useFetch';
import { categoryService } from '../../api/categoryService';
import type { CreateCategoryDto } from '../../types';
import { toast } from '../../utils/toast';
import './CategoryFormPage.css';

export function CategoryFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [formData, setFormData] = useState<CreateCategoryDto>({
    name: '',
    description: '',
    imageUrl: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: category, isLoading: categoryLoading } = useFetch(
    () => categoryService.getById(id!),
    [id]
  );

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name,
        description: category.description,
        imageUrl: category.imageUrl || '',
      });
    }
  }, [category]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'El nombre es obligatorio';
    else if (formData.name.trim().length < 2) newErrors.name = 'Mínimo 2 caracteres';
    if (!formData.description.trim()) newErrors.description = 'La descripción es obligatoria';
    else if (formData.description.trim().length < 10) newErrors.description = 'Mínimo 10 caracteres';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: keyof CreateCategoryDto, value: string) => {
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
      if (isEditing && id) {
        await categoryService.update(id, formData);
        toast.success('Categoría actualizada');
      } else {
        await categoryService.create(formData);
        toast.success('Categoría creada');
      }
      navigate('/admin/categories');
    } catch (err: unknown) {
      const error = err as { response?: { status: number; data?: { message: string } } };
      if (error.response?.status === 400) {
        setErrors({ form: error.response.data?.message || 'Datos inválidos' });
      } else if (error.response?.status === 409) {
        setErrors({ form: 'Ya existe una categoría con ese nombre' });
      } else if (error.response?.status === 403) {
        setErrors({ form: 'No tienes permisos para realizar esta acción' });
      } else {
        setErrors({ form: 'Error al guardar. Intenta de nuevo.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isEditing && categoryLoading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Cargando categoría...</p>
      </div>
    );
  }

  return (
    <div className="category-form-page">
      <header className="form-header">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => navigate('/admin/categories')}
          aria-label="Volver"
        >
          ← Volver
        </button>
        <div>
          <h1 className="form-title">{isEditing ? 'Editar categoría' : 'Nueva categoría'}</h1>
          <p className="form-subtitle">
            {isEditing
              ? 'Modifica los datos de la categoría'
              : 'Crea una nueva categoría para clasificar eventos'}
          </p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="form-card" noValidate>
        {errors.form && (
          <div className="form-error" role="alert">
            {errors.form}
          </div>
        )}

        <div className="input-group">
          <label htmlFor="name" className="input-label">Nombre *</label>
          <input
            type="text"
            id="name"
            className={`input-field ${errors.name ? 'input-error' : ''}`}
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="Ej: Conciertos, Talleres, Deportes..."
            disabled={isSubmitting}
            maxLength={100}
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
          <label htmlFor="description" className="input-label">Descripción *</label>
          <textarea
            id="description"
            className={`input-field ${errors.description ? 'input-error' : ''}`}
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            placeholder="Describe qué tipo de eventos incluye esta categoría..."
            rows={4}
            disabled={isSubmitting}
            maxLength={500}
            aria-invalid={errors.description ? 'true' : 'false'}
            aria-describedby={errors.description ? 'description-error' : undefined}
          />
          {errors.description && (
            <span id="description-error" className="error-message" role="alert">
              {errors.description}
            </span>
          )}
        </div>

        <div className="input-group">
          <label htmlFor="imageUrl" className="input-label">URL de imagen (opcional)</label>
          <input
            type="url"
            id="imageUrl"
            className="input-field"
            value={formData.imageUrl}
            onChange={(e) => handleChange('imageUrl', e.target.value)}
            placeholder="https://ejemplo.com/imagen.jpg"
            disabled={isSubmitting}
          />
          <p className="input-hint">Deja vacío para usar imagen por defecto</p>
        </div>

        {formData.imageUrl && (
          <div className="image-preview">
            <img src={formData.imageUrl} alt="Vista previa" />
            <p>Vista previa de la imagen</p>
          </div>
        )}

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/admin/categories')}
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