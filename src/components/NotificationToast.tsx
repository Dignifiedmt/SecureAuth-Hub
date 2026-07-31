import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { Notification } from '../types';

interface NotificationToastProps {
  notifications: Notification[];
  onDismiss: (id: string) => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({
  notifications,
  onDismiss,
}) => {
  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full px-4 sm:px-0">
      {notifications.map((notif) => {
        const icons = {
          success: <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />,
          error: <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />,
          info: <Info className="w-5 h-5 text-sky-600 shrink-0" />,
        };

        const borders = {
          success: 'border-emerald-200 bg-emerald-50/95 text-emerald-950',
          error: 'border-rose-200 bg-rose-50/95 text-rose-950',
          info: 'border-sky-200 bg-sky-50/95 text-sky-950',
        };

        return (
          <div
            key={notif.id}
            className={`flex items-start gap-3 p-4 rounded-xl border shadow-lg backdrop-blur-md transition-all duration-300 ${
              borders[notif.type]
            }`}
            role="alert"
          >
            {icons[notif.type]}
            <div className="flex-1 text-sm">
              <p className="font-semibold">{notif.title}</p>
              <p className="text-xs mt-0.5 opacity-90">{notif.message}</p>
            </div>
            <button
              onClick={() => onDismiss(notif.id)}
              className="text-gray-400 hover:text-gray-700 p-1 rounded-lg transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
