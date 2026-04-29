// src/components/NotificationProvider.jsx
import { Toaster, toast } from 'sonner';
import { CheckCircle, XCircle, AlertCircle, Info } from 'lucide-react';

// Custom icons for different toast types
const icons = {
  success: <CheckCircle className="w-5 h-5 text-green-500" />,
  error: <XCircle className="w-5 h-5 text-red-500" />,
  warning: <AlertCircle className="w-5 h-5 text-yellow-500" />,
  info: <Info className="w-5 h-5 text-blue-500" />
};

export const NotificationProvider = ({ children }) => {
  return (
    <>
      {children}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          className: 'notification-toast',
          style: {
            background: 'white',
            color: '#1f2937',
            border: '1px solid #e5e7eb',
            borderRadius: '12px',
            padding: '16px',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            fontFamily: 'system-ui, -apple-system, sans-serif',
          },
        }}
      />
    </>
  );
};

// Custom hook for notifications
export const useNotification = () => {
  const showNotification = {
    success: (message, options = {}) => {
      toast.custom((t) => (
        <div className="notification-content success">
          <div className="notification-icon">{icons.success}</div>
          <div className="notification-message">
            <h4 className="notification-title">Success</h4>
            <p className="notification-description">{message}</p>
          </div>
          <button onClick={() => toast.dismiss(t)} className="notification-close">
            ×
          </button>
        </div>
      ), options);
    },
    
    error: (message, options = {}) => {
      toast.custom((t) => (
        <div className="notification-content error">
          <div className="notification-icon">{icons.error}</div>
          <div className="notification-message">
            <h4 className="notification-title">Error</h4>
            <p className="notification-description">{message}</p>
          </div>
          <button onClick={() => toast.dismiss(t)} className="notification-close">
            ×
          </button>
        </div>
      ), options);
    },
    
    warning: (message, options = {}) => {
      toast.custom((t) => (
        <div className="notification-content warning">
          <div className="notification-icon">{icons.warning}</div>
          <div className="notification-message">
            <h4 className="notification-title">Warning</h4>
            <p className="notification-description">{message}</p>
          </div>
          <button onClick={() => toast.dismiss(t)} className="notification-close">
            ×
          </button>
        </div>
      ), options);
    },
    
    info: (message, options = {}) => {
      toast.custom((t) => (
        <div className="notification-content info">
          <div className="notification-icon">{icons.info}</div>
          <div className="notification-message">
            <h4 className="notification-title">Info</h4>
            <p className="notification-description">{message}</p>
          </div>
          <button onClick={() => toast.dismiss(t)} className="notification-close">
            ×
          </button>
        </div>
      ), options);
    },
    
    // Promise-based notification for async operations
    promise: async (promise, messages) => {
      return toast.promise(promise, {
        loading: messages.loading || 'Loading...',
        success: messages.success || 'Operation completed successfully!',
        error: messages.error || 'An error occurred!',
      });
    },
  };

  return showNotification;
};