import { useState, useEffect } from 'react';
import { useApi } from '@/react-app/hooks/useApi';
import { useMode } from '@/react-app/hooks/useMode';
import { Household } from '@/shared/types';
import { Users, Plus, Copy, Check, UserPlus, Settings, Crown, Shield } from 'lucide-react';

export default function Households() {
  const { apiCall } = useApi();
  const { isHouseholdMode } = useMode();
  const [households, setHouseholds] = useState<Household[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [newHousehold, setNewHousehold] = useState({
    name: ''
  });
  const [joinCode, setJoinCode] = useState('');

  useEffect(() => {
    if (isHouseholdMode) {
      fetchHouseholds();
    } else {
      setLoading(false);
    }
  }, [isHouseholdMode]);

  const fetchHouseholds = async () => {
    try {
      const data = await apiCall('/api/households');
      setHouseholds(data);
    } catch (error) {
      console.error('Failed to fetch households:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateHousehold = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiCall('/api/households', {
        method: 'POST',
        body: JSON.stringify(newHousehold),
      });
      setNewHousehold({ name: '' });
      setShowCreateForm(false);
      fetchHouseholds();
    } catch (error) {
      console.error('Failed to create household:', error);
    }
  };

  const handleJoinHousehold = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiCall('/api/households/join', {
        method: 'POST',
        body: JSON.stringify({ invite_code: joinCode }),
      });
      setJoinCode('');
      setShowJoinForm(false);
      fetchHouseholds();
    } catch (error) {
      console.error('Failed to join household:', error);
    }
  };

  const copyInviteCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (error) {
      console.error('Failed to copy code:', error);
    }
  };

  if (!isHouseholdMode) {
    return (
      <div className="text-center py-12">
        <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Household Management</h2>
        <p className="text-gray-600 mb-4">
          Switch to Household mode to create and manage households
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Household Management</h1>
          <p className="mt-2 text-gray-600">Create and manage your households</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowJoinForm(true)}
            className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-lg hover:from-green-600 hover:to-green-700 transition-all flex items-center space-x-2"
          >
            <UserPlus className="h-4 w-4" />
            <span>Join Household</span>
          </button>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Create Household</span>
          </button>
        </div>
      </div>

      {/* Create Household Form */}
      {showCreateForm && (
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Household</h3>
          <form onSubmit={handleCreateHousehold} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Household Name
              </label>
              <input
                type="text"
                value={newHousehold.name}
                onChange={(e) => setNewHousehold({ ...newHousehold, name: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="e.g., Smith Family Home"
              />
            </div>
            
            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all"
              >
                Create Household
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

      {/* Join Household Form */}
      {showJoinForm && (
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Join Existing Household</h3>
          <form onSubmit={handleJoinHousehold} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Invite Code
              </label>
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter the invite code"
              />
              <p className="text-sm text-gray-500 mt-1">
                Ask your household admin for the invite code
              </p>
            </div>
            
            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-lg hover:from-green-600 hover:to-green-700 transition-all"
              >
                Join Household
              </button>
              <button
                type="button"
                onClick={() => setShowJoinForm(false)}
                className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Households List */}
      <div className="space-y-4">
        {households.length === 0 ? (
          <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-12 text-center">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No households yet</h3>
            <p className="text-gray-600 mb-4">Create a new household or join an existing one to get started</p>
            <div className="flex justify-center space-x-3">
              <button
                onClick={() => setShowCreateForm(true)}
                className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all"
              >
                Create Household
              </button>
              <button
                onClick={() => setShowJoinForm(true)}
                className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-lg hover:from-green-600 hover:to-green-700 transition-all"
              >
                Join Household
              </button>
            </div>
          </div>
        ) : (
          households.map((household) => (
            <div key={household.id} className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{household.name}</h3>
                      <p className="text-sm text-gray-500">
                        Created {new Date(household.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Invite Code</p>
                        <code className="text-lg font-mono bg-white px-3 py-2 rounded border">
                          {household.invite_code}
                        </code>
                      </div>
                      <button
                        onClick={() => copyInviteCode(household.invite_code || '')}
                        className="bg-blue-100 text-blue-700 p-2 rounded-lg hover:bg-blue-200 transition-all"
                        title="Copy invite code"
                      >
                        {copiedCode === household.invite_code ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Share this code with family members to invite them
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 ml-6">
                  <div className="flex items-center space-x-1 bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm">
                    <Crown className="h-4 w-4" />
                    <span>Admin</span>
                  </div>
                  <button className="bg-gray-100 text-gray-600 p-2 rounded-lg hover:bg-gray-200 transition-all" title="Household settings">
                    <Settings className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Information Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Shield className="h-6 w-6 text-blue-600" />
            <h3 className="font-semibold text-gray-900">Privacy & Permissions</h3>
          </div>
          <ul className="text-sm text-gray-600 space-y-2">
            <li>• Household admins can manage bills and suggestions</li>
            <li>• Personal inventory stays private to each user</li>
            <li>• Shared items are visible to all household members</li>
            <li>• Financial data is never shared with households</li>
          </ul>
        </div>
        
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
          <div className="flex items-center space-x-3 mb-4">
            <Users className="h-6 w-6 text-green-600" />
            <h3 className="font-semibold text-gray-900">Household Features</h3>
          </div>
          <ul className="text-sm text-gray-600 space-y-2">
            <li>• Share inventory items with family members</li>
            <li>• Collaborative bill management</li>
            <li>• Household suggestions workflow</li>
            <li>• Shared shopping lists and reminders</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
