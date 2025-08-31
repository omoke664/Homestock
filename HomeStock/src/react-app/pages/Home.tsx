import { useState, useEffect } from 'react';
import { useApi } from '@/react-app/hooks/useApi';
import { Package, Receipt, TrendingUp, Users, Calendar, AlertTriangle } from 'lucide-react';

export default function Home() {
  const { apiCall } = useApi();
  const [stats, setStats] = useState({
    totalItems: 0,
    pendingBills: 0,
    monthlyExpenses: 0,
    households: 0,
    expiringItems: 0,
    unpaidBills: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [items, bills, transactions, households] = await Promise.all([
          apiCall('/api/items'),
          apiCall('/api/bills'),
          apiCall('/api/transactions'),
          apiCall('/api/households')
        ]);

        const currentMonth = new Date().getMonth();
        const monthlyExpenses = transactions
          .filter((t: any) => 
            t.type === 'expense' && 
            new Date(t.transaction_date).getMonth() === currentMonth
          )
          .reduce((sum: number, t: any) => sum + t.amount, 0);

        const unpaidBills = bills.filter((b: any) => !b.is_paid).length;
        
        const expiringItems = items.filter((item: any) => {
          if (!item.expiry_date) return false;
          const expiryDate = new Date(item.expiry_date);
          const today = new Date();
          const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          return daysUntilExpiry <= 7 && daysUntilExpiry >= 0;
        }).length;

        setStats({
          totalItems: items.length,
          pendingBills: bills.length,
          monthlyExpenses,
          households: households.length,
          expiringItems,
          unpaidBills
        });
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [apiCall]);

  const statCards = [
    {
      title: 'Total Items',
      value: stats.totalItems,
      icon: Package,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Unpaid Bills',
      value: stats.unpaidBills,
      icon: Receipt,
      color: 'from-red-500 to-red-600',
      bgColor: 'bg-red-50'
    },
    {
      title: 'Monthly Expenses',
      value: `$${stats.monthlyExpenses.toFixed(2)}`,
      icon: TrendingUp,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Households',
      value: stats.households,
      icon: Users,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50'
    }
  ];

  const alerts = [
    {
      title: 'Items Expiring Soon',
      count: stats.expiringItems,
      icon: Calendar,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      title: 'Overdue Bills',
      count: stats.unpaidBills,
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">Welcome back! Here's what's happening with your household.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                <stat.icon className={`h-6 w-6 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Alerts */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Alerts & Notifications</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.map((alert, index) => (
            <div key={index} className={`p-4 rounded-xl ${alert.bgColor} border border-white/30`}>
              <div className="flex items-center space-x-3">
                <alert.icon className={`h-5 w-5 ${alert.color}`} />
                <div>
                  <p className="font-medium text-gray-900">{alert.title}</p>
                  <p className={`text-sm ${alert.color}`}>
                    {alert.count} {alert.count === 1 ? 'item' : 'items'} need attention
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="p-4 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700 transition-all transform hover:scale-105">
            <Package className="h-6 w-6 mx-auto mb-2" />
            <span className="text-sm font-medium">Add Item</span>
          </button>
          <button className="p-4 rounded-xl bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 transition-all transform hover:scale-105">
            <Receipt className="h-6 w-6 mx-auto mb-2" />
            <span className="text-sm font-medium">Add Bill</span>
          </button>
          <button className="p-4 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white hover:from-purple-600 hover:to-purple-700 transition-all transform hover:scale-105">
            <TrendingUp className="h-6 w-6 mx-auto mb-2" />
            <span className="text-sm font-medium">Add Transaction</span>
          </button>
        </div>
      </div>
    </div>
  );
}
