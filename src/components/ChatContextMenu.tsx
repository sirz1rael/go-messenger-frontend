import React from 'react';
import { 
  Archive, 
  Pin, 
  BellOff, 
  EyeOff, 
  Trash2, 
  MoreVertical,
  Check,
  X
} from 'lucide-react';

interface ChatContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  chatId: string;
  isPinned?: boolean;
  isMuted?: boolean;
  muteUntil?: string | 'forever' | null;
  onAction: (action: string, payload?: any) => void;
}

const ChatContextMenu: React.FC<ChatContextMenuProps> = ({ 
  x, 
  y, 
  onClose, 
  isPinned, 
  isMuted,
  muteUntil,
  onAction 
}) => {
  const menuRef = React.useRef<HTMLDivElement>(null);
  const [timeRemaining, setTimeRemaining] = React.useState<string>('');

  // Логика таймера для мьюта
  React.useEffect(() => {
    if (!isMuted || !muteUntil || muteUntil === 'forever') {
      setTimeRemaining('');
      return;
    }

    const updateTimer = () => {
      const end = new Date(muteUntil).getTime();
      const now = new Date().getTime();
      const diff = end - now;

      if (diff <= 0) {
        setTimeRemaining('Expired');
        // Автоматический анмьют можно вызвать через onAction, но лучше делать это в store при загрузке
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeRemaining(
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [isMuted, muteUntil]);

  // Закрытие при клике вне меню
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  // Корректировка позиции, чтобы меню не уходило за экран
  const [position, setPosition] = React.useState({ top: y, left: x });

  React.useEffect(() => {
    if (menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect();
      const newX = x + rect.width > window.innerWidth ? x - rect.width : x;
      const newY = y + rect.height > window.innerHeight ? y - rect.height : y;
      setPosition({ top: newY, left: newX });
    }
  }, [x, y]);

  const handleAction = (action: string, payload?: any) => {
    onAction(action, payload);
    onClose();
  };

  return (
    <div
      ref={menuRef}
      className="fixed z-50 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-1 text-sm animate-in fade-in zoom-in-95 duration-100"
      style={{ top: position.top, left: position.left }}
    >
      {/* Archive */}
      <button
        onClick={() => handleAction('archive')}
        className="w-full flex items-center px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      >
        <Archive className="w-4 h-4 mr-3 text-gray-500 dark:text-gray-400" />
        Archive
      </button>

      {/* Pin */}
      <button
        onClick={() => handleAction('pin')}
        className="w-full flex items-center px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      >
        <Pin className={`w-4 h-4 mr-3 ${isPinned ? 'text-blue-500 fill-blue-500' : 'text-gray-500 dark:text-gray-400'}`} />
        {isPinned ? 'Unpin' : 'Pin'}
        {isPinned && <Check className="w-4 h-4 ml-auto text-blue-500" />}
      </button>

      {/* Mute notifications (Submenu simulation) */}
      <div className="relative group">
        <button
          className="w-full flex items-center justify-between px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <div className="flex items-center">
            <BellOff className={`w-4 h-4 mr-3 ${isMuted ? 'text-orange-500' : 'text-gray-500 dark:text-gray-400'}`} />
            {isMuted ? 'Unmute' : 'Mute notifications'}
          </div>
          {isMuted ? (
            <X className="w-3 h-3 text-gray-400" />
          ) : (
            <MoreVertical className="w-3 h-3 text-gray-400 rotate-90" />
          )}
        </button>
        
        {!isMuted && (
          /* Submenu for muting */
          <div className="absolute left-full top-0 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-1 ml-1 hidden group-hover:block z-50">
            <button
              onClick={() => handleAction('mute', '1h')}
              className="w-full flex items-center px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 text-xs"
            >
              For 1 hour
            </button>
            <button
              onClick={() => handleAction('mute', '12h')}
              className="w-full flex items-center px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 text-xs"
            >
              For 12 hours
            </button>
            <button
              onClick={() => handleAction('mute', 'forever')}
              className="w-full flex items-center px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 text-xs"
            >
              Forever
            </button>
          </div>
        )}

        {isMuted && muteUntil && (
          /* Display unmute button with timer when muted */
          <div className="absolute left-full top-0 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-1 ml-1 hidden group-hover:block z-50">
            <button
              onClick={() => handleAction('unmute')}
              className="w-full flex items-center justify-between px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 text-xs"
            >
              <span>Unmute</span>
              <X className="w-3 h-3 text-gray-400" />
            </button>
            <div className="px-4 py-2 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
              {muteUntil === 'forever' ? (
                <span>Muted forever</span>
              ) : (
                <span className="font-mono">{timeRemaining || formatMuteDuration()}</span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Mark as unread */}
      <button
        onClick={() => handleAction('markUnread')}
        className="w-full flex items-center px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      >
        <EyeOff className="w-4 h-4 mr-3 text-gray-500 dark:text-gray-400" />
        Mark as unread
      </button>

      <div className="h-px bg-gray-200 dark:bg-gray-700 my-1" />

      {/* Clear history */}
      <div className="relative group">
        <button
          className="w-full flex items-center justify-between px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <div className="flex items-center">
            <Trash2 className="w-4 h-4 mr-3 text-gray-500 dark:text-gray-400" />
            Clear history
          </div>
          <MoreVertical className="w-3 h-3 text-gray-400 rotate-90" />
        </button>

        {/* Submenu */}
        <div className="absolute left-full top-0 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 py-1 ml-1 hidden group-hover:block z-50">
          <button
            onClick={() => handleAction('clearHistory', 'me')}
            className="w-full flex items-center px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 text-xs"
          >
            For me
          </button>
          <button
            onClick={() => handleAction('clearHistory', 'everyone')}
            className="w-full flex items-center px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 text-xs"
          >
            For everyone
          </button>
        </div>
      </div>

      {/* Delete chat */}
      <button
        onClick={() => handleAction('delete')}
        className="w-full flex items-center px-4 py-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
      >
        <Trash2 className="w-4 h-4 mr-3" />
        Delete chat
      </button>
    </div>
  );
};

export default ChatContextMenu;
