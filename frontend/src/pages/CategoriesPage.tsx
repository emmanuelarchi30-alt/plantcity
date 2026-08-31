import { Link } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { categoryService } from '../api/categoryService';
import { SafeImage } from '../components/SafeImage';
import './CategoriesPage.css';

export function CategoriesPage() {
  const { data: categories, isLoading, error, refetch } = useFetch(
    () => categoryService.getAll(),
    []
  );

  if (isLoading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Cargando categorías...</p>
      </div>
    );
  }

  return (
    <div className="categories-page">
      <header className="page-header">
        <h1 className="page-title">Categorías</h1>
        <p className="page-subtitle">Explora eventos por categoría</p>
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

      {!error && categories && categories.length > 0 && (
        <div className="categories-grid" role="list">
          {categories.map((category) => (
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
                  <div className="category-card-footer">
                    <span className="category-count">
                      {category.events?.length || 0} evento{category.events?.length !== 1 ? 's' : ''}
                    </span>
                    <span className="category-arrow" aria-hidden="true">→</span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>
      )}

      {!error && categories && categories.length === 0 && !isLoading && (
        <div className="empty-state">
          <div className="empty-icon"><span className="material-symbols-outlined icon-lg">folder_off</span></div>
          <h3>No hay categorías disponibles</h3>
          <p>Vuelve más tarde para ver las categorías de eventos.</p>
        </div>
      )}
    </div>
  );
}