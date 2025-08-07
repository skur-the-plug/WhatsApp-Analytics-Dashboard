import React, { useState, useEffect, useCallback } from 'react';
import { 
  MessageCircle, 
  BarChart3, 
  Users, 
  Calendar, 
  RefreshCw, 
  Database,
  Filter,
  Eye
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import ChatViewer from './components/ChatViewer';
import { Message, Stats, Operations } from './types';

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [operations, setOperations] = useState<Operations | null>(null);
  const [groups, setGroups] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [showChatViewer, setShowChatViewer] = useState(false);
  const [usingDemoData, setUsingDemoData] = useState(false);
  const [filters, setFilters] = useState({
    limit: '100',
    since: '7d',
    group: 'all'
  });

  const API_BASE = 'http://localhost:3001/api';

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      const [messagesRes, statsRes, operationsRes, groupsRes, healthRes] = await Promise.all([
        fetch(`${API_BASE}/messages?${new URLSearchParams(filters)}`),
        fetch(`${API_BASE}/stats`),
        fetch(`${API_BASE}/operations`),
        fetch(`${API_BASE}/groups`),
        fetch(`${API_BASE}/health`)
      ]);

      const [messagesData, statsData, operationsData, groupsData, healthData] = await Promise.all([
        messagesRes.json(),
        statsRes.json(),
        operationsRes.json(),
        groupsRes.json(),
        healthRes.json()
      ]);

      setMessages(messagesData);
      setStats(statsData);
      setOperations(operationsData);
      setGroups(groupsData);
      setUsingDemoData(healthData.usingDemoData);
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-refresh every minute
  useEffect(() => {
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleRefresh = () => {
    fetchData();
  };

  const handleFilterChange = (newFilters: Partial<typeof filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-500 rounded-lg">
                <MessageCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900">
                  WhatsApp Analytics
                </h1>
                <p className="text-sm text-slate-600">
                  Group Chat Analysis Dashboard
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {usingDemoData && (
                <div className="flex items-center space-x-2 px-3 py-1 bg-amber-100 rounded-full">
                  <Database className="w-4 h-4 text-amber-600" />
                  <span className="text-sm text-amber-800 font-medium">Demo Data</span>
                </div>
              )}
              
              <button
                onClick={handleRefresh}
                disabled={loading}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>
          
          {lastRefresh && (
            <div className="mt-2 text-sm text-slate-500">
              Last updated: {lastRefresh.toLocaleString()}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="mb-8 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center space-x-2 mb-4">
            <Filter className="w-5 h-5 text-slate-600" />
            <h2 className="text-lg font-semibold text-slate-900">Filters</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Limit
              </label>
              <select
                value={filters.limit}
                onChange={(e) => handleFilterChange({ limit: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="100">100 messages</option>
                <option value="500">500 messages</option>
                <option value="1000">1000 messages</option>
                <option value="all">All messages</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Time Period
              </label>
              <select
                value={filters.since}
                onChange={(e) => handleFilterChange({ since: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="24h">Last 24 hours</option>
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Group
              </label>
              <select
                value={filters.group}
                onChange={(e) => handleFilterChange({ group: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Groups</option>
                {groups.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex items-end">
              <button
                onClick={() => setShowChatViewer(true)}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>View Chats</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dashboard */}
        <Dashboard 
          messages={messages}
          stats={stats}
          operations={operations}
          loading={loading}
        />

        {/* Chat Viewer Modal */}
        {showChatViewer && (
          <ChatViewer
            messages={messages}
            onClose={() => setShowChatViewer(false)}
          />
        )}
      </main>
    </div>
  );
}

export default App;