import React, { useState, useRef, useEffect } from 'react';
import { X, Search, MessageCircle, User } from 'lucide-react';
import { Message } from '../types';

interface ChatViewerProps {
  messages: Message[];
  onClose: () => void;
}

const ChatViewer: React.FC<ChatViewerProps> = ({ messages, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const groups = [...new Set(messages.map(m => m.group_name))];

  const filteredMessages = messages.filter(message => {
    const matchesSearch = message.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         message.sender_jid.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGroup = selectedGroup === 'all' || message.group_name === selectedGroup;
    return matchesSearch && matchesGroup;
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [filteredMessages]);

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  };

  const formatSender = (sender: string) => {
    if (sender === 'You') return 'You';
    if (sender.includes('@')) {
      const number = sender.split('@')[0];
      return number.startsWith('+') ? number : `+${number}`;
    }
    return sender;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-500 rounded-lg">
              <MessageCircle className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-slate-900">Chat Viewer</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Controls */}
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search messages or senders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Groups</option>
              {groups.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-slate-50 to-white">
          {filteredMessages.length === 0 ? (
            <div className="text-center text-slate-500 py-8">
              No messages found matching your criteria
            </div>
          ) : (
            <>
              {filteredMessages.slice().reverse().map((message, index) => {
                const isFromUser = message.sender_jid === 'You';
                const sender = formatSender(message.sender_jid);
                
                return (
                  <div
                    key={index}
                    className={`flex ${isFromUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] ${isFromUser ? 'order-last' : ''}`}>
                      {/* Group badge */}
                      <div className={`text-xs text-slate-500 mb-1 ${isFromUser ? 'text-right' : 'text-left'}`}>
                        {message.group_name}
                      </div>
                      
                      {/* Message bubble */}
                      <div
                        className={`p-3 rounded-2xl shadow-sm ${
                          isFromUser
                            ? 'bg-green-500 text-white rounded-br-md'
                            : 'bg-white border border-slate-200 rounded-bl-md'
                        }`}
                      >
                        {/* Sender info for non-user messages */}
                        {!isFromUser && (
                          <div className="flex items-center space-x-2 mb-2 pb-2 border-b border-slate-100">
                            <User className="w-4 h-4 text-slate-400" />
                            <span className="text-xs font-medium text-blue-600">
                              {sender}
                            </span>
                          </div>
                        )}
                        
                        {/* Message content */}
                        <p className={`text-sm ${isFromUser ? 'text-white' : 'text-slate-800'}`}>
                          {message.message}
                        </p>
                        
                        {/* Timestamp */}
                        <div className={`text-xs mt-2 ${isFromUser ? 'text-green-100' : 'text-slate-400'} text-right`}>
                          {formatTime(message.timestamp)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50">
          <div className="text-sm text-slate-500 text-center">
            Showing {filteredMessages.length} of {messages.length} messages
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatViewer;