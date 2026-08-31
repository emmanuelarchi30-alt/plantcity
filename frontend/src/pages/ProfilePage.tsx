import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from '../utils/toast';

export function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [avatar, setAvatar] = useState(user?.avatar ?? '');
  const [isSaving, setIsSaving] = useState(false);

  const defaultAvatar = (seedName: string) =>
    `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${encodeURIComponent(seedName || 'usuario')}`;

  useEffect(() => {
    if (user) {
      setName(user.name);
      setAvatar(user.avatar ?? '');
    }
  }, [user]);

  const normalizeAvatarUrl = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return '';

    const isDataUri = trimmed.startsWith('data:image/');
    const isHttpUrl = /^https?:\/\//i.test(trimmed);

    if (isDataUri || isHttpUrl) {
      return trimmed;
    }

    return '';
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!user) return;

    const trimmedName = name.trim();
    const normalizedAvatar = normalizeAvatarUrl(avatar);

    if (trimmedName.length < 2) {
      toast.error('El nombre debe tener al menos 2 caracteres');
      return;
    }

    if (avatar.trim() && !normalizedAvatar) {
      toast.error('La URL del avatar debe empezar con http://, https:// o ser una imagen en base64');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile({
        name: trimmedName,
        avatar: normalizedAvatar || undefined,
      });
      toast.success('Perfil actualizado correctamente');
    } catch (error: unknown) {
      const axiosError = error as {
        response?: { data?: { message?: string } };
      };

      const backendMessage = axiosError.response?.data?.message;
      toast.error(
        backendMessage || 'No se pudo actualizar el perfil. Revisa la conexión o intenta nuevamente.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) {
    return null;
  }

  const isLeader = user.email.toLowerCase() === 'emmanuel@gmail.com';
  const previewAvatar = (avatar || user.avatar || defaultAvatar(user.name)).trim();

  return (
    <section className="profile-page">
      <div className="profile-card">
        <div className="profile-header">
          <img
            src={previewAvatar}
            alt={user.name}
            className="profile-avatar"
            onError={(event) => {
              event.currentTarget.src = defaultAvatar(user.name || 'usuario');
            }}
          />
          <div>
            <h1>{isLeader ? 'Bienvenido, líder Emmanuel' : `Perfil de ${user.name}`}</h1>
            <p>{user.email}</p>
            <span className={`role-badge ${isLeader ? 'leader' : user.role}`}>
              {isLeader ? 'Líder' : user.role}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="profile-form">
          <div className="input-group">
            <label htmlFor="profile-name" className="input-label">Nombre</label>
            <input
              id="profile-name"
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label htmlFor="profile-avatar" className="input-label">URL del avatar</label>
            <input
              id="profile-avatar"
              className="input-field"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={isSaving}>
            {isSaving ? 'Guardando...' : 'Guardar perfil'}
          </button>
        </form>
      </div>
    </section>
  );
}
