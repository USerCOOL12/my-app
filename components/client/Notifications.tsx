import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Bell, 
  ShoppingBag, 
  Tag, 
  ShieldCheck, 
  Trash2,
  Clock,
  CheckCheck,
  ChevronRight
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
type NotificationType = 'order' | 'promo' | 'system';

interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  actionText?: string;
}

// ═════════════════════════════════════════════════════════════════════════════
//  Main Component
// ═════════════════════════════════════════════════════════════════════════════
export function Notifications({ onBack }: { onBack?: () => void }) {
  const [activeFilter, setActiveFilter] = useState<'all' | NotificationType>('all');
  const [isLoading, setIsLoading] = useState(true);
  
  // Simulated Customer Notifications Database
  const [notifications, setNotifications] = useState<AppNotification[]>([
    {
      id: '1',
      type: 'order',
      title: 'Driver is arriving soon! 🛵',
      message: 'Sipho is 2 minutes away with your order from Mama Joy\'s Kitchen. Please meet him at the gate.',
      isRead: false,
      createdAt: new Date().toISOString(),
      actionText: 'Track Order'
    },
    {
      id: '2',
      type: 'promo',
      title: '50% OFF your next Kota! 🍔',
      message: 'Hungry? Use code KASI50 at checkout to get half off your next meal. Valid until midnight!',
      isRead: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), // 3 hours ago
      actionText: 'Order Now'
    },
    {
      id: '3',
      type: 'order',
      title: 'Order Delivered Successfully',
      message: 'Your order #8492 has been delivered. Enjoy your meal! Don\'t forget to rate your driver.',
      isRead: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
    },
    {
      id: '4',
      type: 'system',
      title: 'Welcome to Kasi Delivery!',
      message: 'Your account has been successfully created. Add a payment method to speed up your first checkout.',
      isRead: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
    }
  ]);

  useEffect(() => {
    // Simulate network load
    setTimeout(() => setIsLoading(false), 500);
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const filteredNotifications = notifications.filter(n => 
    activeFilter === 'all' ? true : n.type === activeFilter
  );

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const deleteNotification = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent the click from also triggering "mark as read"
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Helper to format time "2 hours ago", "Yesterday", etc.
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffHours < 48) return 'Yesterday';
    return date.toLocaleDateString('en-ZA', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12 font-sans animate-in fade-in slide-in-from-right-2 duration-300">
      
      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="bg-slate-900 text-white sticky top-0 z-20 shadow-lg">
        <div className="max-w-lg mx-auto px-4 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {onBack && (
              <button onClick={onBack} className="p-2 -ml-2 bg-slate-800 hover:bg-slate-700 rounded-full transition-colors">
                <ArrowLeft className="w-5 h-5 text-slate-300" />
              </button>
            )}
            <h2 className="text-xl font-bold tracking-wide flex items-center gap-2">
              <Bell className="w-5 h-5 text-orange-400" /> Inbox
            </h2>
          </div>
          
          {unreadCount > 0 && (
            <Badge className="bg-orange-500 hover:bg-orange-600 text-white border-0 font-bold px-3 py-1 shadow-sm">
              {unreadCount} New
            </Badge>
          )}
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 mt-6 space-y-6">

        {/* Action Bar */}
        <div className="flex items-center justify-between">
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
            {(['all', 'order', 'promo', 'system'] as const).map(filter => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-4 py-2 rounded-full text-sm font-bold capitalize transition-all whitespace-nowrap ${
                  activeFilter === filter
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                {filter === 'all' ? 'All Alerts' : filter + 's'}
              </button>
            ))}
          </div>
        </div>

        {unreadCount > 0 && activeFilter === 'all' && (
          <div className="flex justify-end">
            <button 
              onClick={markAllAsRead}
              className="text-sm font-bold text-orange-600 flex items-center gap-1.5 hover:text-orange-800 transition-colors bg-orange-50 px-3 py-1.5 rounded-lg"
            >
              <CheckCheck className="w-4 h-4" /> Mark all as read
            </button>
          </div>
        )}

        {/* Notifications List */}
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <div key={i} className="bg-slate-200 rounded-3xl p-4 animate-pulse h-32" />)}
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Bell className="w-10 h-10 text-slate-300" />
            </div>
            <p className="font-bold text-slate-900 text-lg">You're all caught up!</p>
            <p className="text-sm text-slate-500 mt-2 px-6">No new notifications in this category right now.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map(notif => {
              
              // Dynamic Icon & Colors based on type
              let Icon = Bell;
              let colorClass = 'bg-slate-100 text-slate-600';
              
              if (notif.type === 'order') { Icon = ShoppingBag; colorClass = 'bg-blue-100 text-blue-600'; }
              if (notif.type === 'promo') { Icon = Tag; colorClass = 'bg-emerald-100 text-emerald-600'; }
              if (notif.type === 'system') { Icon = ShieldCheck; colorClass = 'bg-slate-100 text-slate-600'; }

              return (
                <Card 
                  key={notif.id} 
                  onClick={() => markAsRead(notif.id)}
                  className={`border-0 rounded-3xl transition-all cursor-pointer overflow-hidden group relative ${
                    notif.isRead ? 'bg-white shadow-sm border border-slate-100' : 'bg-orange-50/30 shadow-md ring-1 ring-orange-200'
                  }`}
                >
                  {/* Unread Indicator Dot */}
                  {!notif.isRead && (
                    <div className="absolute top-5 right-5 w-2.5 h-2.5 bg-orange-500 rounded-full shadow-sm shadow-orange-500/50"></div>
                  )}

                  <CardContent className="p-5 sm:p-6">
                    <div className="flex gap-4">
                      {/* Icon */}
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${colorClass}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      
                      {/* Content */}
                      <div className="flex-1 min-w-0 pr-4">
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <h4 className={`font-bold text-base truncate ${notif.isRead ? 'text-slate-700' : 'text-slate-900'}`}>
                            {notif.title}
                          </h4>
                        </div>
                        <p className={`text-sm leading-relaxed line-clamp-2 ${notif.isRead ? 'text-slate-500' : 'text-slate-700 font-medium'}`}>
                          {notif.message}
                        </p>
                        
                        {/* Footer (Time & Actions) */}
                        <div className="flex items-center justify-between mt-4">
                          <p className="text-xs font-bold text-slate-400 flex items-center gap-1.5 uppercase tracking-wider">
                            <Clock className="w-3.5 h-3.5" /> {formatTime(notif.createdAt)}
                          </p>
                          
                          <div className="flex items-center gap-3">
                            {notif.actionText && (
                              <span className="text-xs font-bold text-orange-600 flex items-center gap-0.5 group-hover:underline">
                                {notif.actionText} <ChevronRight className="w-3 h-3" />
                              </span>
                            )}
                            <button 
                              onClick={(e) => deleteNotification(notif.id, e)}
                              className="text-slate-300 hover:text-rose-500 hover:bg-rose-50 p-2 rounded-xl transition-colors opacity-0 group-hover:opacity-100"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}