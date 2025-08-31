import { useState, useEffect } from 'react';
import { useApi } from '@/react-app/hooks/useApi';
import { useMode } from '@/react-app/hooks/useMode';
import { Bill } from '@/shared/types';
import EditBillModal from '@/react-app/components/EditBillModal';
import { Receipt, Plus, Calendar, DollarSign, CheckCircle, Clock, AlertTriangle, Edit, Trash2 } from 'lucide-react';

export default function Bills() {
  const { apiCall } = useApi();
  const { isHouseholdMode } = useMode();
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const [newBill, setNewBill] = useState({
    name: '',
    amount: '',
    due_date: '',
    category: '',
    recurrence: 'monthly' as 'monthly' | 'weekly' | 'custom',
    visibility: 'shared' as 'private' | 'shared',
    payment_reference: ''
  });

  useEffect(() => {
    if (isHouseholdMode) {
      fetchBills();
    } else {
      setLoading(false);
    }
  }, [isHouseholdMode]);

  const fetchBills = async () => {
    try {
      const data = await apiCall('/api/bills');
      setBills(data);
    } catch (error) {
      console.error('Failed to fetch bills:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBill = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiCall('/api/bills', {
        method: 'POST',
        body: JSON.stringify({
          ...newBill,
          amount: parseFloat(newBill.amount),
          due_date: newBill.due_date || undefined,
          category: newBill.category || undefined,
          payment_reference: newBill.payment_reference || undefined
        }),
      });
      setNewBill({
        name: '',
        amount: '',
        due_date: '',
        category: '',
        recurrence: 'monthly',
        visibility: 'shared',
        payment_reference: ''
      });
      setShowCreateForm(false);
      fetchBills();
    } catch (error) {
      console.error('Failed to create bill:', error);
    }
  };

  const handleTogglePaid = async (billId: number, isPaid: boolean) => {
    try {
      await apiCall(`/api/bills/${billId}`, {
        method: 'PUT',
        body: JSON.stringify({
          is_paid: !isPaid,
          paid_date: !isPaid ? new Date().toISOString().split('T')[0] : null
        }),
      });
      fetchBills();
    } catch (error) {
      console.error('Failed to update bill:', error);
    }
  };

  const handleDeleteBill = async (billId: number) => {
    if (!confirm('Are you sure you want to delete this bill?')) return;
    
    try {
      await apiCall(`/api/bills/${billId}`, { method: 'DELETE' });
      fetchBills();
    } catch (error) {
      console.error('Failed to delete bill:', error);
    }
  };

  const handleEditBill = (bill: Bill) => {
    setEditingBill(bill);
  };

  const getBillStatus = (bill: Bill) => {
    if (bill.is_paid) {
      return { status: 'paid', color: 'text-green-600 bg-green-50', icon: CheckCircle };
    }
    
    if (bill.due_date) {
      const dueDate = new Date(bill.due_date);
      const today = new Date();
      const daysUntilDue = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysUntilDue < 0) {
        return { status: 'overdue', color: 'text-red-600 bg-red-50', icon: AlertTriangle };
      } else if (daysUntilDue <= 3) {
        return { status: 'due soon', color: 'text-orange-600 bg-orange-50', icon: Clock };
      }
    }
    
    return { status: 'pending', color: 'text-yellow-600 bg-yellow-50', icon: Clock };
  };

  const getTotalAmount = () => {
    return bills.reduce((sum, bill) => sum + bill.amount, 0);
  };

  const getUnpaidAmount = () => {
    return bills.filter(bill => !bill.is_paid).reduce((sum, bill) => sum + bill.amount, 0);
  };

  if (!isHouseholdMode) {
    return (
      <div className="text-center py-12">
        <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Bills & Utilities</h2>
        <p className="text-gray-600 mb-4">
          Switch to Household mode to manage bills and utilities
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
          <h1 className="text-3xl font-bold text-gray-900">Bills & Utilities</h1>
          <p className="mt-2 text-gray-600">Track and manage household bills</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Bill</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Bills</p>
              <p className="text-2xl font-bold text-gray-900">{bills.length}</p>
            </div>
            <Receipt className="h-8 w-8 text-blue-600" />
          </div>
        </div>
        
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Amount</p>
              <p className="text-2xl font-bold text-gray-900">${getTotalAmount().toFixed(2)}</p>
            </div>
            <DollarSign className="h-8 w-8 text-green-600" />
          </div>
        </div>
        
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Unpaid Amount</p>
              <p className="text-2xl font-bold text-gray-900">${getUnpaidAmount().toFixed(2)}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-600" />
          </div>
        </div>
      </div>

      {/* Create Bill Form */}
      {showCreateForm && (
        <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Bill</h3>
          <form onSubmit={handleCreateBill} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bill Name
                </label>
                <input
                  type="text"
                  value={newBill.name}
                  onChange={(e) => setNewBill({ ...newBill, name: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Electricity"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Amount
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={newBill.amount}
                  onChange={(e) => setNewBill({ ...newBill, amount: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0.00"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  value={newBill.due_date}
                  onChange={(e) => setNewBill({ ...newBill, due_date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <input
                  type="text"
                  value={newBill.category}
                  onChange={(e) => setNewBill({ ...newBill, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., utilities"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Recurrence
                </label>
                <select
                  value={newBill.recurrence}
                  onChange={(e) => setNewBill({ ...newBill, recurrence: e.target.value as 'monthly' | 'weekly' | 'custom' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="monthly">Monthly</option>
                  <option value="weekly">Weekly</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Visibility
                </label>
                <select
                  value={newBill.visibility}
                  onChange={(e) => setNewBill({ ...newBill, visibility: e.target.value as 'private' | 'shared' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="shared">Shared with household</option>
                  <option value="private">Private</option>
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Payment Reference
              </label>
              <input
                type="text"
                value={newBill.payment_reference}
                onChange={(e) => setNewBill({ ...newBill, payment_reference: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Account number or reference"
              />
            </div>
            
            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all"
              >
                Add Bill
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

      {/* Bills List */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Bills</h2>
        
        {bills.length === 0 ? (
          <div className="text-center py-12">
            <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No bills yet</h3>
            <p className="text-gray-600 mb-4">Start by adding your first household bill</p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all"
            >
              Add Bill
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {bills.map((bill) => {
              const status = getBillStatus(bill);
              return (
                <div key={bill.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-gray-900">{bill.name}</h3>
                        <span className={`text-xs px-2 py-1 rounded-full ${status.color}`}>
                          {status.status}
                        </span>
                        {bill.category && (
                          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                            {bill.category}
                          </span>
                        )}
                        {bill.visibility === 'private' && (
                          <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                            Private
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span className="font-medium text-lg text-gray-900">
                          ${bill.amount.toFixed(2)}
                        </span>
                        
                        {bill.due_date && (
                          <div className="flex items-center space-x-1">
                            <Calendar className="h-4 w-4" />
                            <span>Due: {new Date(bill.due_date).toLocaleDateString()}</span>
                          </div>
                        )}
                        
                        <span className="capitalize">{bill.recurrence}</span>
                        
                        {bill.payment_reference && (
                          <span>Ref: {bill.payment_reference}</span>
                        )}
                      </div>
                      
                      {bill.is_paid && bill.paid_date && (
                        <p className="text-sm text-green-600 mt-1">
                          Paid on {new Date(bill.paid_date).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <status.icon className={`h-5 w-5 ${status.color.split(' ')[0]}`} />
                      
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleEditBill(bill)}
                          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="Edit bill"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteBill(bill.id)}
                          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          title="Delete bill"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleTogglePaid(bill.id, bill.is_paid)}
                          className={`px-3 py-1 rounded-lg text-sm font-medium transition-all ${
                            bill.is_paid
                              ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                              : 'bg-green-100 text-green-700 hover:bg-green-200'
                          }`}
                        >
                          {bill.is_paid ? 'Mark Unpaid' : 'Mark Paid'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Bill Modal */}
      <EditBillModal
        isOpen={!!editingBill}
        onClose={() => setEditingBill(null)}
        onSuccess={() => {
          fetchBills();
          setEditingBill(null);
        }}
        bill={editingBill}
      />
    </div>
  );
}
