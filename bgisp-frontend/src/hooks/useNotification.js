// hooks/useNotification.js
import { useCallback, useRef } from 'react';
import { useNotification as useSonnerNotification } from '../components/NotificationProvider';

export const useNotification = () => {
  const notification = useSonnerNotification();
  const lastToastRef = useRef({ message: '', time: 0 });

  const showNotification = useCallback((type, message) => {
    const now = Date.now();
    
    // Prevent showing the same message within 2 seconds
    if (
      lastToastRef.current.message === message &&
      now - lastToastRef.current.time < 2000
    ) {
      return;
    }

    lastToastRef.current = { message, time: now };
    
    switch (type) {
      case 'success':
        notification.success(message);
        break;
      case 'error':
        notification.error(message);
        break;
      case 'warning':
        notification.warning(message);
        break;
      case 'info':
        notification.info(message);
        break;
      default:
        notification.info(message);
    }
  }, [notification]);

  return {
    success: (msg) => showNotification('success', msg),
    error: (msg) => showNotification('error', msg),
    warning: (msg) => showNotification('warning', msg),
    info: (msg) => showNotification('info', msg),
    promise: notification.promise,
  };
};