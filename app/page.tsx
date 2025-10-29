'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';

type CallStatus = 'scheduled' | 'in-progress' | 'completed' | 'missed';
type CallPriority = 'high' | 'medium' | 'low';

interface Call {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  projectType: string;
  scheduledTime: string;
  duration: number;
  status: CallStatus;
  priority: CallPriority;
  notes: string;
  aiSuggestions: string[];
}

export default function Home() {
  const [calls, setCalls] = useState<Call[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'scheduled' | 'in-progress' | 'completed'>('all');
  const [newCall, setNewCall] = useState<Partial<Call>>({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    projectType: '',
    scheduledTime: '',
    duration: 30,
    status: 'scheduled',
    priority: 'medium',
    notes: '',
  });

  useEffect(() => {
    const storedCalls = localStorage.getItem('freelanceCalls');
    if (storedCalls) {
      setCalls(JSON.parse(storedCalls));
    } else {
      const sampleCalls: Call[] = [
        {
          id: '1',
          customerName: 'John Smith',
          customerEmail: 'john@example.com',
          customerPhone: '+1-555-0123',
          projectType: 'Website Development',
          scheduledTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
          duration: 45,
          status: 'scheduled',
          priority: 'high',
          notes: 'Needs e-commerce functionality',
          aiSuggestions: [
            'Review portfolio examples before call',
            'Prepare pricing estimates for e-commerce features',
            'Ask about payment gateway preferences'
          ]
        }
      ];
      setCalls(sampleCalls);
      localStorage.setItem('freelanceCalls', JSON.stringify(sampleCalls));
    }
  }, []);

  const saveCalls = (updatedCalls: Call[]) => {
    setCalls(updatedCalls);
    localStorage.setItem('freelanceCalls', JSON.stringify(updatedCalls));
  };

  const generateAISuggestions = (projectType: string, priority: CallPriority): string[] => {
    const suggestions: string[] = [];

    if (priority === 'high') {
      suggestions.push('Prioritize this call - high-value opportunity');
    }

    if (projectType.toLowerCase().includes('website') || projectType.toLowerCase().includes('web')) {
      suggestions.push('Discuss hosting and domain requirements');
      suggestions.push('Show responsive design examples');
      suggestions.push('Ask about timeline and launch date');
    } else if (projectType.toLowerCase().includes('mobile') || projectType.toLowerCase().includes('app')) {
      suggestions.push('Clarify iOS vs Android requirements');
      suggestions.push('Discuss app store submission process');
      suggestions.push('Ask about backend/API needs');
    } else if (projectType.toLowerCase().includes('design')) {
      suggestions.push('Prepare design portfolio');
      suggestions.push('Discuss brand guidelines and style preferences');
      suggestions.push('Ask about revision rounds');
    } else {
      suggestions.push('Understand project scope and deliverables');
      suggestions.push('Discuss timeline and milestones');
      suggestions.push('Clarify budget expectations');
    }

    suggestions.push('Send follow-up email with proposal within 24 hours');

    return suggestions;
  };

  const handleAddCall = () => {
    if (!newCall.customerName || !newCall.scheduledTime) {
      alert('Please fill in customer name and scheduled time');
      return;
    }

    const call: Call = {
      id: Date.now().toString(),
      customerName: newCall.customerName || '',
      customerEmail: newCall.customerEmail || '',
      customerPhone: newCall.customerPhone || '',
      projectType: newCall.projectType || '',
      scheduledTime: newCall.scheduledTime || new Date().toISOString(),
      duration: newCall.duration || 30,
      status: newCall.status || 'scheduled',
      priority: newCall.priority || 'medium',
      notes: newCall.notes || '',
      aiSuggestions: generateAISuggestions(newCall.projectType || '', newCall.priority || 'medium')
    };

    saveCalls([...calls, call]);
    setShowAddForm(false);
    setNewCall({
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      projectType: '',
      scheduledTime: '',
      duration: 30,
      status: 'scheduled',
      priority: 'medium',
      notes: '',
    });
  };

  const updateCallStatus = (id: string, status: CallStatus) => {
    const updatedCalls = calls.map(call =>
      call.id === id ? { ...call, status } : call
    );
    saveCalls(updatedCalls);
  };

  const deleteCall = (id: string) => {
    if (confirm('Are you sure you want to delete this call?')) {
      saveCalls(calls.filter(call => call.id !== id));
    }
  };

  const filteredCalls = calls.filter(call => {
    if (activeTab === 'all') return true;
    return call.status === activeTab;
  }).sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime();
  });

  const getStatusColor = (status: CallStatus) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'missed': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
    }
  };

  const getPriorityColor = (priority: CallPriority) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Freelance Call Agent
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            AI-powered assistant to manage your customer calls efficiently
          </p>
        </header>

        <div className="mb-6 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                activeTab === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600'
              }`}
            >
              All Calls ({calls.length})
            </button>
            <button
              onClick={() => setActiveTab('scheduled')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                activeTab === 'scheduled'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600'
              }`}
            >
              Scheduled ({calls.filter(c => c.status === 'scheduled').length})
            </button>
            <button
              onClick={() => setActiveTab('in-progress')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                activeTab === 'in-progress'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600'
              }`}
            >
              In Progress ({calls.filter(c => c.status === 'in-progress').length})
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                activeTab === 'completed'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600'
              }`}
            >
              Completed ({calls.filter(c => c.status === 'completed').length})
            </button>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition"
          >
            + Add New Call
          </button>
        </div>

        {showAddForm && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Schedule New Call</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  value={newCall.customerName}
                  onChange={(e) => setNewCall({ ...newCall, customerName: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={newCall.customerEmail}
                  onChange={(e) => setNewCall({ ...newCall, customerEmail: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                  placeholder="john@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={newCall.customerPhone}
                  onChange={(e) => setNewCall({ ...newCall, customerPhone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                  placeholder="+1-555-0123"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Project Type
                </label>
                <input
                  type="text"
                  value={newCall.projectType}
                  onChange={(e) => setNewCall({ ...newCall, projectType: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                  placeholder="Website Development"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Scheduled Time *
                </label>
                <input
                  type="datetime-local"
                  value={newCall.scheduledTime ? new Date(newCall.scheduledTime).toISOString().slice(0, 16) : ''}
                  onChange={(e) => setNewCall({ ...newCall, scheduledTime: new Date(e.target.value).toISOString() })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  value={newCall.duration}
                  onChange={(e) => setNewCall({ ...newCall, duration: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                  placeholder="30"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Priority
                </label>
                <select
                  value={newCall.priority}
                  onChange={(e) => setNewCall({ ...newCall, priority: e.target.value as CallPriority })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Notes
                </label>
                <textarea
                  value={newCall.notes}
                  onChange={(e) => setNewCall({ ...newCall, notes: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-700 dark:text-white"
                  rows={3}
                  placeholder="Additional notes about the call..."
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleAddCall}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition"
              >
                Schedule Call
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="px-6 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg font-medium transition"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-4">
          {filteredCalls.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
              <p className="text-gray-500 dark:text-gray-400 text-lg">
                No calls found. Add your first call to get started!
              </p>
            </div>
          ) : (
            filteredCalls.map((call) => (
              <div
                key={call.id}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-start gap-3">
                    <div className={`w-3 h-3 rounded-full ${getPriorityColor(call.priority)} mt-2`} />
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                        {call.customerName}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {call.projectType}
                      </p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(call.status)}`}>
                    {call.status}
                  </span>
                </div>

                <div className="grid md:grid-cols-2 gap-3 mb-4 text-sm">
                  {call.customerEmail && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <span>📧</span>
                      <span>{call.customerEmail}</span>
                    </div>
                  )}
                  {call.customerPhone && (
                    <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                      <span>📞</span>
                      <span>{call.customerPhone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <span>🕒</span>
                    <span>{format(new Date(call.scheduledTime), 'MMM dd, yyyy HH:mm')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <span>⏱️</span>
                    <span>{call.duration} minutes</span>
                  </div>
                </div>

                {call.notes && (
                  <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      <strong>Notes:</strong> {call.notes}
                    </p>
                  </div>
                )}

                {call.aiSuggestions && call.aiSuggestions.length > 0 && (
                  <div className="mb-4 p-3 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                    <p className="text-sm font-medium text-indigo-900 dark:text-indigo-200 mb-2">
                      🤖 AI Suggestions:
                    </p>
                    <ul className="space-y-1">
                      {call.aiSuggestions.map((suggestion, idx) => (
                        <li key={idx} className="text-sm text-indigo-800 dark:text-indigo-300">
                          • {suggestion}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  {call.status === 'scheduled' && (
                    <button
                      onClick={() => updateCallStatus(call.id, 'in-progress')}
                      className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm font-medium transition"
                    >
                      Start Call
                    </button>
                  )}
                  {call.status === 'in-progress' && (
                    <button
                      onClick={() => updateCallStatus(call.id, 'completed')}
                      className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition"
                    >
                      Complete Call
                    </button>
                  )}
                  {call.status === 'scheduled' && (
                    <button
                      onClick={() => updateCallStatus(call.id, 'missed')}
                      className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition"
                    >
                      Mark as Missed
                    </button>
                  )}
                  {(call.status === 'completed' || call.status === 'missed') && (
                    <button
                      onClick={() => updateCallStatus(call.id, 'scheduled')}
                      className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition"
                    >
                      Reschedule
                    </button>
                  )}
                  <button
                    onClick={() => deleteCall(call.id)}
                    className="px-4 py-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg text-sm font-medium transition"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
