import { useEffect, useState } from 'react';
import { toast } from '../utils/toast';

export function ToastContainer() {
  const [toasts, setToasts] = useState(toast.getAll());

  useEffect(() => {
    const unsubscribe = toast.subscribe(setToasts);
    return unsubscribe;
  }, []);

  return (
    <div className="toast-container" role="region" aria-live="polite" aria-label="Notificaciones">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.type}`}>
          <span className="toast-icon" aria-hidden="true">
            {t.type === 'success' && <span className="material-symbols-outlined icon">check_circle</span>}
            {t.type === 'error' && <span className="material-symbols-outlined icon">error</span>}
            {t.type === 'warning' && <span className="material-symbols-outlined icon">warning</span>}
            {t.type === 'info' && <span className="material-symbols-outlined icon">info</span>}
          </span>
          <span className="toast-message">{t.message}</span>
        </div>
      ))}
    </div>
  );
}