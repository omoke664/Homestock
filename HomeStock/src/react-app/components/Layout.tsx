import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { useAuth } from '@/react-app/hooks/useAuth';
import { useMode } from '@/react-app/hooks/useMode';
import ModeToggle from '@/react-app/components/ModeToggle';
import { 
  Home, 
  Package, 
  Lightbulb, 
  Receipt, 
  TrendingUp, 
  BarChart3, 
  Settings, 
  LogOut,
  Users,
  AlertCircle
} from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { user, logout } = useAuth();
  const { isPersonalMode, isHouseholdMode } = useMode();
  const location = useLocation();

  // Navigation items based on mode
  const personalNavigation = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Inventory', href: '/inventory', icon: Package },
    { name: 'Finance', href: '/finance', icon: TrendingUp },
    { name: 'Reports', href: '/reports', icon: BarChart3 },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  const householdNavigation = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Inventory', href: '/inventory', icon: Package },
    { name: 'Suggestions', href: '/suggestions', icon: Lightbulb },
    { name: 'Bills', href: '/bills', icon: Receipt },
    { name: 'Reports', href: '/reports', icon: BarChart3 },
    { name: 'Households', href: '/households', icon: Users },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  const navigation = isPersonalMode ? personalNavigation : householdNavigation;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white/80 backdrop-blur-md border-r border-slate-200/60 shadow-xl">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-center h-16 px-4 border-b border-slate-200/60">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <Package className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                HomeStock
              </span>
            </div>
          </div>

          {/* User info & Mode Toggle */}
          <div className="p-4 border-b border-slate-200/60 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                <span className="text-white font-medium">
                  {user?.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
            </div>
            
            {/* Mode Toggle */}
            <ModeToggle />
            
            {/* Finance access warning */}
            {isHouseholdMode && location.pathname === '/finance' && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  <p className="text-xs text-amber-700">
                    Switch to Personal mode to access Finance
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-4 space-y-1">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              const isDisabled = item.href === '/finance' && isHouseholdMode;
              
              if (isDisabled) {
                return (
                  <div
                    key={item.name}
                    className="flex items-center px-3 py-2 rounded-lg text-sm font-medium text-gray-400 cursor-not-allowed opacity-50"
                  >
                    <item.icon className="mr-3 h-5 w-5 text-gray-300" />
                    {item.name}
                  </div>
                );
              }
              
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <item.icon className={`mr-3 h-5 w-5 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Logout */}
          <div className="p-4 border-t border-slate-200/60">
            <button
              onClick={logout}
              className="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-gray-100 hover:text-gray-900 transition-colors"
            >
              <LogOut className="mr-3 h-5 w-5 text-gray-400" />
              Sign out
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="pl-64">
        <main className="py-8 px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
