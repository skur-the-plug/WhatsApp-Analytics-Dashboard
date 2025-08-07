import React from 'react';
import { MessageCircle, Users, Calendar, TrendingUp } from 'lucide-react';
import { Stats } from '../types';

interface StatsCardsProps {
  stats: Stats | null;
  loading: boolean;
}

const StatsCards: React.FC<StatsCardsProps> = ({ stats, loading }) => {
  const cards = [
    {
      title: 'Total Messages',
      value: stats?.total || 0,
      icon: MessageCircle,
      color: 'blue',
      change: '+12%'
    },
    {
      title: 'Unique Senders',
      value: stats?.topSenders?.length || 0,
      icon: Users,
      color: 'green',
      change: '+5%'
    },
    {
      title: 'Days Tracked',
      value: stats?.daily?.length || 0,
      icon: Calendar,
      color: 'purple',
      change: '+3%'
    },
    {
      title: 'Avg. Daily Messages',
      value: stats?.daily?.length ? Math.round(stats.total / stats.daily.length) : 0,
      icon: TrendingUp,
      color: 'orange',
      change: '+8%'
    }
  ];

  const colorClasses = {
    blue: 'bg-blue-500 text-blue-600 bg-blue-50',
    green: 'bg-green-500 text-green-600 bg-green-50',
    purple: 'bg-purple-500 text-purple-600 bg-purple-50',
    orange: 'bg-orange-500 text-orange-600 bg-orange-50'
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        const colors = colorClasses[card.color as keyof typeof colorClasses].split(' ');
        
        return (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${colors[2]}`}>
                <Icon className={`w-6 h-6 ${colors[1]}`} />
              </div>
              <span className="text-sm text-green-600 font-medium">{card.change}</span>
            </div>
            
            <div className="space-y-1">
              <h3 className="text-sm font-medium text-slate-600">{card.title}</h3>
              {loading ? (
                <div className="h-8 bg-slate-200 rounded animate-pulse"></div>
              ) : (
                <p className="text-2xl font-bold text-slate-900">
                  {card.value.toLocaleString()}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCards;