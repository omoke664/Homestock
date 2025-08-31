import { useState, useEffect } from 'react';
import { useAuth } from '@/react-app/hooks/useAuth';
import { useMode } from '@/react-app/hooks/useMode';
import { UserSettings } from '@/shared/types';
import { Settings as SettingsIcon, Bell, Smartphone, Shield, User, Palette, Save, Check } from 'lucide-react';

export default function Settings() {
  const { user } = useAuth();
  const { mode, setMode } = useMode();
  const [settings, setSettings] = useState<Partial<UserSettings>>({
    sms_sync_enabled: false,
    notifications_low_stock: true,
    notifications_bills: true,
    notifications_suggestions: true
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // For now, we'll use default settings since we don't have a settings endpoint
    // In production, this would fetch from /api/user-settings
    setLoading(false);
  }, []);

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      // This would normally call /api/user-settings
      // await apiCall('/api/user-settings', {
      //   method: 'PUT',
      //   body: JSON.stringify(settings),
      // });
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error('Failed to save settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleSettingChange = (key: keyof UserSettings, value: boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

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
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="mt-2 text-gray-600">Manage your account preferences and app settings</p>
      </div>

      {/* User Profile */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <User className="h-6 w-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">Profile Information</h2>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-xl">
              {user?.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900">{user?.name}</h3>
            <p className="text-gray-600">{user?.email}</p>
            <span className="inline-block mt-1 text-sm bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
              {user?.role === 'admin' ? 'Administrator' : 'User'}
            </span>
          </div>
        </div>
      </div>

      {/* App Mode */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Palette className="h-6 w-6 text-purple-600" />
          <h2 className="text-xl font-semibold text-gray-900">App Mode</h2>
        </div>
        
        <div className="space-y-4">
          <p className="text-gray-600 text-sm">
            Choose how you want to use HomeStock. You can switch between modes anytime.
          </p>
          
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setMode('personal')}
              className={`flex-1 py-3 px-4 rounded-md text-sm font-medium transition-all ${
                mode === 'personal'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="text-center">
                <User className="h-5 w-5 mx-auto mb-1" />
                <div>Personal Mode</div>
                <div className="text-xs text-gray-500 mt-1">Private inventory & finance</div>
              </div>
            </button>
            <button
              onClick={() => setMode('household')}
              className={`flex-1 py-3 px-4 rounded-md text-sm font-medium transition-all ${
                mode === 'household'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <div className="text-center">
                <SettingsIcon className="h-5 w-5 mx-auto mb-1" />
                <div>Household Mode</div>
                <div className="text-xs text-gray-500 mt-1">Shared items & bills</div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Bell className="h-6 w-6 text-green-600" />
          <h2 className="text-xl font-semibold text-gray-900">Notifications</h2>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900">Low Stock Alerts</h3>
              <p className="text-sm text-gray-600">Get notified when items are running low or expired</p>
            </div>
            <button
              onClick={() => handleSettingChange('notifications_low_stock', !settings.notifications_low_stock)}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
                settings.notifications_low_stock ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  settings.notifications_low_stock ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900">Bill Reminders</h3>
              <p className="text-sm text-gray-600">Receive reminders about upcoming bills</p>
            </div>
            <button
              onClick={() => handleSettingChange('notifications_bills', !settings.notifications_bills)}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
                settings.notifications_bills ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  settings.notifications_bills ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900">Household Suggestions</h3>
              <p className="text-sm text-gray-600">Get notified about new household suggestions</p>
            </div>
            <button
              onClick={() => handleSettingChange('notifications_suggestions', !settings.notifications_suggestions)}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
                settings.notifications_suggestions ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  settings.notifications_suggestions ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* SMS Sync */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Smartphone className="h-6 w-6 text-orange-600" />
          <h2 className="text-xl font-semibold text-gray-900">SMS Integration</h2>
        </div>
        
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <p className="text-sm text-amber-700">
              <strong>Coming Soon:</strong> SMS parsing for automatic bill and receipt tracking. 
              This feature will require explicit user consent and will be completely optional.
            </p>
          </div>
          
          <div className="flex items-center justify-between opacity-50">
            <div>
              <h3 className="font-medium text-gray-900">SMS Sync</h3>
              <p className="text-sm text-gray-600">Automatically parse bills and receipts from SMS (requires consent)</p>
            </div>
            <button
              disabled
              className="relative inline-flex h-6 w-11 flex-shrink-0 cursor-not-allowed rounded-full border-2 border-transparent bg-gray-200"
            >
              <span className="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 translate-x-0" />
            </button>
          </div>
        </div>
      </div>

      {/* Privacy & Security */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Shield className="h-6 w-6 text-red-600" />
          <h2 className="text-xl font-semibold text-gray-900">Privacy & Security</h2>
        </div>
        
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-medium text-blue-900 mb-2">Data Privacy Guarantees</h3>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Your personal inventory data is completely private</li>
              <li>• Financial transactions are never shared with anyone</li>
              <li>• Household data is only shared with household members</li>
              <li>• All data is encrypted at rest and in transit</li>
              <li>• You can export or delete your data anytime</li>
            </ul>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button className="bg-gray-100 text-gray-700 p-3 rounded-lg hover:bg-gray-200 transition-all text-sm">
              Export My Data
            </button>
            <button className="bg-red-100 text-red-700 p-3 rounded-lg hover:bg-red-200 transition-all text-sm">
              Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Save Settings */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-gray-900">Save Changes</h3>
            <p className="text-sm text-gray-600">Your preferences will be saved to your account</p>
          </div>
          <button
            onClick={handleSaveSettings}
            disabled={saving}
            className={`px-6 py-2 rounded-lg font-medium transition-all flex items-center space-x-2 ${
              saved
                ? 'bg-green-100 text-green-700'
                : saving
                ? 'bg-gray-100 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700'
            }`}
          >
            {saved ? (
              <>
                <Check className="h-4 w-4" />
                <span>Saved!</span>
              </>
            ) : saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Settings</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
