import React from 'react';
import { MessageCircle, Users, TrendingUp, PieChart } from 'lucide-react';
import StatsCards from './StatsCards';
import MessagesChart from './MessagesChart';
import SendersChart from './SendersChart';
import OperationsChart from './OperationsChart';
import { Message, Stats, Operations } from '../types';

interface DashboardProps {
  messages: Message[];
  stats: Stats | null;
  operations: Operations | null;
  loading: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ messages, stats, operations, loading }) => {
  return (
    <div className="space-y-8">
      {/* Stats Cards */}
      <StatsCards stats={stats} loading={loading} />

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Messages per Day Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center space-x-2 mb-6">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-slate-900">Messages per Day</h2>
          </div>
          <MessagesChart stats={stats} loading={loading} />
        </div>

        {/* Top Senders Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center space-x-2 mb-6">
            <Users className="w-5 h-5 text-green-600" />
            <h2 className="text-lg font-semibold text-slate-900">Top Senders</h2>
          </div>
          <SendersChart stats={stats} loading={loading} />
        </div>
      </div>

      {/* Operations Classification Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center space-x-2 mb-6">
          <PieChart className="w-5 h-5 text-purple-600" />
          <h2 className="text-lg font-semibold text-slate-900">Operation Classification</h2>
        </div>
        <OperationsChart operations={operations} loading={loading} />
      </div>

      {/* Recent Messages Preview */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center space-x-2 mb-6">
          <MessageCircle className="w-5 h-5 text-indigo-600" />
          <h2 className="text-lg font-semibold text-slate-900">Recent Messages</h2>
        </div>
        
        {loading ? (
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-slate-200 rounded w-1/4 mb-2"></div>
                <div className="h-6 bg-slate-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {messages.slice(0, 10).map((message, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-4 py-2 bg-slate-50 rounded-r-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-slate-900">
                    {message.group_name}
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(message.timestamp).toLocaleString()}
                  </span>
                </div>
                <div className="text-sm text-slate-600 mb-1">
                  From: {message.sender_jid === 'You' ? 'You' : message.sender_jid.split('@')[0]}
                </div>
                <p className="text-slate-800">{message.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;