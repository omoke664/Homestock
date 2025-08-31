import { useState, useEffect } from 'react';
import { useApi } from '@/react-app/hooks/useApi';
import { useMode } from '@/react-app/hooks/useMode';
import { Item } from '@/shared/types';
import AddItemModal from '@/react-app/components/AddItemModal';
import { Package, Plus, Search, Filter, Calendar, MapPin, Edit, Trash2 } from 'lucide-react';

export default function Inventory() {
  const { apiCall } = useApi();
  const { isHouseholdMode } = useMode();
  const [items, setItems] = useState<Item[]>([]);
  const [filteredItems, setFilteredItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  useEffect(() => {
    fetchItems();
  }, []);

  useEffect(() => {
    let filtered = items;
    
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (categoryFilter && categoryFilter !== 'all') {
      filtered = filtered.filter(item => item.category === categoryFilter);
    }
    
    setFilteredItems(filtered);
  }, [items, searchTerm, categoryFilter]);

  const fetchItems = async () => {
    try {
      const data = await apiCall('/api/items');
      setItems(data);
    } catch (error) {
      console.error('Failed to fetch items:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', ...new Set(items.map(item => item.category).filter((cat): cat is string => Boolean(cat)))];

  const getExpiryStatus = (expiryDate: string | null) => {
    if (!expiryDate) return null;
    
    const expiry = new Date(expiryDate);
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry < 0) return { status: 'expired', color: 'text-red-600 bg-red-50' };
    if (daysUntilExpiry <= 3) return { status: 'expiring', color: 'text-orange-600 bg-orange-50' };
    if (daysUntilExpiry <= 7) return { status: 'soon', color: 'text-yellow-600 bg-yellow-50' };
    return null;
  };

  const handleAddItem = () => {
    setShowAddModal(true);
  };

  const handleDeleteItem = async (itemId: number) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    try {
      await apiCall(`/api/items/${itemId}`, { method: 'DELETE' });
      fetchItems();
    } catch (error) {
      console.error('Failed to delete item:', error);
    }
  };

  const handleEditItem = (item: Item) => {
    setEditingItem(item);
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Inventory</h1>
          <p className="mt-2 text-gray-600">Manage your household items and track expiry dates</p>
        </div>
        <button
          onClick={handleAddItem}
          className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Item</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category || 'Uncategorized'}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => {
          const expiryStatus = getExpiryStatus(item.expiry_date);
          return (
            <div key={item.id} className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg border border-white/20 p-6 hover:shadow-xl transition-all">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                    <Package className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{item.name}</h3>
                    {item.category && (
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                        {item.category}
                      </span>
                    )}
                  </div>
                </div>
                {expiryStatus && (
                  <span className={`text-xs px-2 py-1 rounded-full ${expiryStatus.color}`}>
                    {expiryStatus.status}
                  </span>
                )}
              </div>

              {item.description && (
                <p className="text-sm text-gray-600 mb-3">{item.description}</p>
              )}

              <div className="space-y-2">
                {item.quantity > 0 && (
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="font-medium">Quantity:</span>
                    <span className="ml-2">{item.quantity} {item.unit || 'units'}</span>
                  </div>
                )}

                {item.location && (
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="h-3 w-3 mr-1" />
                    <span>{item.location}</span>
                  </div>
                )}

                {item.expiry_date && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="h-3 w-3 mr-1" />
                    <span>Expires: {new Date(item.expiry_date).toLocaleDateString()}</span>
                  </div>
                )}

                {item.purchase_price && (
                  <div className="flex items-center text-sm text-gray-600">
                    <span className="font-medium">Cost:</span>
                    <span className="ml-2">${item.purchase_price.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {item.is_shared && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                    Shared with household
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-12">
          <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No items found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || categoryFilter ? 'Try adjusting your filters' : 'Start by adding your first item'}
          </p>
          <button
            onClick={handleAddItem}
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all"
          >
            Add Item
          </button>
        </div>
      )}

      {/* Add Item Modal */}
      <AddItemModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={fetchItems}
        householdId={isHouseholdMode ? 1 : undefined} // TODO: Get actual household ID
      />
    </div>
  );
}
