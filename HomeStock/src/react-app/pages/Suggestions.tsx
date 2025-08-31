import { useState, useEffect } from 'react';
import { useApi } from '@/react-app/hooks/useApi';
import { useMode } from '@/react-app/hooks/useMode';
import { Suggestion } from '@/shared/types';
import { Lightbulb, Plus, CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';

export default function Suggestions() {
  const { apiCall } = useApi();
  const { isHouseholdMode } = useMode();
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newSuggestion, setNewSuggestion] = useState({
    item_name: '',
    category: '',
    reason: '',
    priority: 'medium' as 'low' | 'medium' | 'high'
  });

  useEffect(() => {
    if (isHouseholdMode) {
      fetchSuggestions();
    } else {
      setLoading(false);
    }
  }, [isHouseholdMode]);

  const fetchSuggestions = async () => {
    try {
      const data = await apiCall('/api/suggestions');
      setSuggestions(data);
    } catch (error) {
      console.error('Failed to fetch suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSuggestion = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiCall('/api/suggestions', {
        method: 'POST',
        body: JSON.stringify(newSuggestion),
      });
      setNewSuggestion({ item_name: '', category: '', reason: '', priority: 'medium' });
      setShowCreateForm(false);
      fetchSuggestions();
    } catch (error) {
      console.error('Failed to create suggestion:', error);
    }
  };

  const handleUpdateSuggestion = async (id: number, status: 'approved' | 'rejected') => {
    try {
      await apiCall(`/api/suggestions/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      fetchSuggestions();
    } catch (error) {
      console.error('Failed to update suggestion:', error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'rejected': return <XCircle className="h-5 w-5 text-red-600" />;
      case 'pending': return <Clock className="h-5 w-5 text-yellow-600" />;
      default: return <AlertTriangle className="h-5 w-5 text-gray-600" />;
    }
  };

  if (!isHouseholdMode) {
    return (
      <div className="text-center py-12">
        <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Suggestions</h2>
        <p className="text-gray-600 mb-4">
          Switch to Household mode to view and manage suggestions
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const pendingSuggestions = suggestions.filter(s => s.status === 'pending');
  const reviewedSuggestions = suggestions.filter(s => s.status !== 'pending');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Suggestions</h1>
          <p className="mt-2 text-gray-600">Manage household inventory suggestions</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Suggestion</span>
        </button>
      </div>

      {/* Create Suggestion Form */}
      {showCreateForm && (
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Suggestion</h3>
          <form onSubmit={handleCreateSuggestion} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Item Name
                </label>
                <input
                  type="text"
                  value={newSuggestion.item_name}
                  onChange={(e) => setNewSuggestion({ ...newSuggestion, item_name: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Milk 2L"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <input
                  type="text"
                  value={newSuggestion.category}
                  onChange={(e) => setNewSuggestion({ ...newSuggestion, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., groceries"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Priority
              </label>
              <select
                value={newSuggestion.priority}
                onChange={(e) => setNewSuggestion({ ...newSuggestion, priority: e.target.value as 'low' | 'medium' | 'high' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Reason
              </label>
              <textarea
                value={newSuggestion.reason}
                onChange={(e) => setNewSuggestion({ ...newSuggestion, reason: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Why is this item needed?"
              />
            </div>
            
            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all"
              >
                Create Suggestion
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Pending Suggestions */}
      {pendingSuggestions.length > 0 && (
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Pending Review</h2>
          <div className="space-y-4">
            {pendingSuggestions.map((suggestion) => (
              <div key={suggestion.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-semibold text-gray-900">{suggestion.item_name}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(suggestion.priority)}`}>
                        {suggestion.priority}
                      </span>
                      {suggestion.category && (
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                          {suggestion.category}
                        </span>
                      )}
                    </div>
                    
                    {suggestion.reason && (
                      <p className="text-sm text-gray-600 mb-3">{suggestion.reason}</p>
                    )}
                    
                    <p className="text-xs text-gray-500">
                      Suggested on {new Date(suggestion.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleUpdateSuggestion(suggestion.id, 'approved')}
                      className="bg-green-100 text-green-700 p-2 rounded-lg hover:bg-green-200 transition-all"
                      title="Approve"
                    >
                      <CheckCircle className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleUpdateSuggestion(suggestion.id, 'rejected')}
                      className="bg-red-100 text-red-700 p-2 rounded-lg hover:bg-red-200 transition-all"
                      title="Reject"
                    >
                      <XCircle className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reviewed Suggestions */}
      {reviewedSuggestions.length > 0 && (
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Review History</h2>
          <div className="space-y-4">
            {reviewedSuggestions.map((suggestion) => (
              <div key={suggestion.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="font-semibold text-gray-900">{suggestion.item_name}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(suggestion.priority)}`}>
                        {suggestion.priority}
                      </span>
                      {suggestion.category && (
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                          {suggestion.category}
                        </span>
                      )}
                    </div>
                    
                    {suggestion.reason && (
                      <p className="text-sm text-gray-600 mb-2">{suggestion.reason}</p>
                    )}
                    
                    <p className="text-xs text-gray-500">
                      Suggested: {new Date(suggestion.created_at).toLocaleDateString()}
                      {suggestion.date_reviewed && (
                        <> • Reviewed: {new Date(suggestion.date_reviewed).toLocaleDateString()}</>
                      )}
                    </p>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    {getStatusIcon(suggestion.status)}
                    <span className={`text-sm font-medium ${
                      suggestion.status === 'approved' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {suggestion.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {suggestions.length === 0 && (
        <div className="text-center py-12">
          <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No suggestions yet</h3>
          <p className="text-gray-600 mb-4">Start by creating your first household item suggestion</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all"
          >
            Create Suggestion
          </button>
        </div>
      )}
    </div>
  );
}
