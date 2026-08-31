import { useState } from 'react';
import { useFetch } from '../../hooks/useFetch';
import { userService } from '../../api/userService';
import { toast } from '../../utils/toast';

export function AdminUsersPage() {
  const { data: users, isLoading, error, refetch } = useFetch(() => userService.getAll(), []);
  const { data: stats } = useFetch(() => userService.getStats(), []);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState<'admin' | 'user'>('user');
  const [isSaving, setIsSaving] = useState(false);

  const startEditing = (user: { id: string; name: string; role: 'admin' | 'user' }) => {
    setEditingId(user.id);
    setName(user.name);
    setRole(user.role);
  };

  const handleSave = async () => {
    if (!editingId) return;
    if (!name.trim()) {
      toast.error('El nombre no puede estar vacío');
      return;
    }

    setIsSaving(true);
    try {
      await userService.update(editingId, {
        name: name.trim(),
        role,
      });
      toast.success('Usuario actualizado');
      setEditingId(null);
      await refetch();
    } catch (err: unknown) {
      const error = err as { response?: { status: number; data?: { message: string } } };
      toast.error(error.response?.data?.message || 'No se pudo actualizar el usuario');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Cargando usuarios...</p>
      </div>
    );
  }

  return (
    <div className="admin-users-page">
      <header className="admin-header">
        <div className="admin-header-content">
          <div>
            <h1 className="admin-title">Usuarios</h1>
            <p className="admin-subtitle">Control del equipo y acceso del líder</p>
          </div>
        </div>
      </header>

      <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card" style={{ padding: '1rem 1.25rem' }}>
          <p className="card-text">Total usuarios</p>
          <h2 style={{ margin: 0 }}>{stats?.totalUsers ?? users?.length ?? 0}</h2>
        </div>
        <div className="card" style={{ padding: '1rem 1.25rem' }}>
          <p className="card-text">Conectados</p>
          <h2 style={{ margin: 0 }}>{stats?.connectedUsers ?? 0}</h2>
        </div>
        <div className="card" style={{ padding: '1rem 1.25rem' }}>
          <p className="card-text">Líder</p>
          <h2 style={{ margin: 0 }}>{stats?.leaderEmail ?? 'emmanuel@gmail.com'}</h2>
        </div>
      </div>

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
              <th scope="col">Usuario</th>
              <th scope="col">Correo</th>
              <th scope="col">Rol</th>
              <th scope="col">Último acceso</th>
              <th scope="col">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users?.map((user) => (
              <tr key={user.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <img
                      src={user.avatar || `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${encodeURIComponent(user.name || 'usuario')}`}
                      alt={user.name}
                      className="user-avatar"
                    />
                    <span>{user.name}</span>
                  </div>
                </td>
                <td>{user.email}</td>
                <td>
                  {editingId === user.id ? (
                    <select className="input-field" value={role} onChange={(e) => setRole(e.target.value as 'admin' | 'user')}>
                      <option value="user">Usuario</option>
                      <option value="admin">Admin</option>
                    </select>
                  ) : (
                    <span className={`role-badge ${user.role === 'admin' ? 'admin' : 'user'}`}>{user.role}</span>
                  )}
                </td>
                <td>
                  {user.lastLoginAt
                    ? new Date(user.lastLoginAt).toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' })
                    : 'Nunca'}
                </td>
                <td>
                  {editingId === user.id ? (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <input
                        className="input-field"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        aria-label="Nombre del usuario"
                      />
                      <button type="button" className="btn btn-sm btn-primary" onClick={handleSave} disabled={isSaving}>
                        {isSaving ? 'Guardando...' : 'Guardar'}
                      </button>
                      <button type="button" className="btn btn-sm btn-outline" onClick={() => setEditingId(null)}>
                        Cancelar
                      </button>
                    </div>
                  ) : (
                    <button type="button" className="btn btn-sm btn-outline" onClick={() => startEditing(user)}>
                      Editar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
