import { UserPlus, MessageSquare, Calendar, FolderKanban, MapPin, Bell } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { useData } from '../context/DataContext';

const iconMap: Record<string, any> = {
  connection: UserPlus,
  message: MessageSquare,
  event: Calendar,
  project: FolderKanban,
};

const colorMap: Record<string, string> = {
  connection: 'bg-[#1E3A8A]',
  message: 'bg-[#14B8A6]',
  event: 'bg-blue-500',
  project: 'bg-purple-500',
};

export function NotificationsPage() {
  const { notifications, markNotificationAsRead, loading } = useData();
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const formatRelativeTime = (date: Date) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins} minutes ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} hours ago`;
    return `${Math.floor(hours / 24)} days ago`;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-20 pb-12 px-4 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-1">Notifications</h1>
            <p className="text-muted-foreground">
              You have {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
            </p>
          </div>
          <button
            onClick={() => notifications.forEach((n) => !n.isRead && markNotificationAsRead(n.id))}
            className="px-4 py-2 text-sm text-[#1E3A8A] dark:text-[#3b82f6] hover:underline"
          >
            Mark all as read
          </button>
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-12">
            <div className="inline-flex w-16 h-16 bg-secondary rounded-full items-center justify-center mb-4">
              <Bell className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No notifications</h3>
            <p className="text-muted-foreground">You're all caught up!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((notification) => {
              const Icon = iconMap[notification.type] || Bell;
              return (
                <div
                  key={notification.id}
                  onClick={() => !notification.isRead && markNotificationAsRead(notification.id)}
                  className={`bg-card border border-border rounded-xl p-4 shadow-sm hover:shadow-md transition-all cursor-pointer ${
                    !notification.isRead ? 'border-l-4 border-l-[#14B8A6]' : ''
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="relative flex-shrink-0">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${colorMap[notification.type] || 'bg-gray-500'}`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold mb-1">{notification.title}</h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {notification.description}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatRelativeTime(notification.timestamp)}
                      </p>
                    </div>

                    {!notification.isRead && (
                      <div className="flex-shrink-0">
                        <div className="w-3 h-3 bg-[#14B8A6] rounded-full" />
                      </div>
                    )}
                  </div>

                  {notification.type === 'connection' && !notification.isRead && (
                    <div className="flex gap-2 mt-4 ml-16">
                      <button className="px-4 py-2 bg-[#14B8A6] hover:bg-[#14B8A6]/90 text-white rounded-lg transition-colors text-sm">
                        Accept
                      </button>
                      <button className="px-4 py-2 border border-border hover:bg-secondary rounded-lg transition-colors text-sm">
                        Decline
                      </button>
                    </div>
                  )}

                  {notification.type === 'message' && !notification.isRead && (
                    <div className="flex gap-2 mt-4 ml-16">
                      <button className="px-4 py-2 bg-[#14B8A6] hover:bg-[#14B8A6]/90 text-white rounded-lg transition-colors text-sm">
                        Reply
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
