import { useState, useEffect } from 'react';
import { getFertilizers, applyFertilizer, getSales } from '../services/api';
import { Plus, Search, Droplets } from 'lucide-react';
import toast from 'react-hot-toast';

const Fertilizers = () => {
  const [fertilizers, setFertilizers] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    farm_crop_id: '',
    fert_id: '',
    date: '',
    qty: '',
    remarks: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [fertRes, salesRes] = await Promise.all([
        getFertilizers(),
        getSales(),
      ]);
      setFertilizers(fertRes.data || []);
      setSales(salesRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await applyFertilizer({
        ...formData,
        farm_crop_id: parseInt(formData.farm_crop_id),
        fert_id: parseInt(formData.fert_id),
        qty: parseFloat(formData.qty),
      });
      toast.success('Fertilizer applied successfully!');
      setShowModal(false);
      setFormData({ farm_crop_id: '', fert_id: '', date: '', qty: '', remarks: '' });
    } catch (error) {
      console.error('Error applying fertilizer:', error);
      toast.error(error.response?.data?.message || 'Failed to apply fertilizer');
    }
  };

  // Get unique farm_crop_ids from sales
  const uniqueFarmCropIds = [...new Set(sales.map(sale => sale.farm_crop_id).filter(Boolean))];

  const filteredFertilizers = fertilizers.filter(
    (fert) =>
      fert.fert_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      fert.fert_type?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Fertilizers</h1>
          <p className="text-gray-600 mt-1">Manage fertilizer applications</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="mt-4 md:mt-0 flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-4 py-2 rounded-lg shadow-md transition-colors"
        >
          <Plus size={20} />
          Apply Fertilizer
        </button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search by fertilizer name or type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        ) : filteredFertilizers.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Droplets size={48} className="mx-auto mb-4 opacity-50" />
            <p>No fertilizers found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fertilizer Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Notes
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredFertilizers.map((fert) => (
                  <tr key={fert.fert_id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{fert.fert_name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full">
                        {fert.fert_type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-500">{fert.notes || 'N/A'}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Apply Fertilizer Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Apply Fertilizer</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Farm Crop ID *
                </label>
                <select
                  required
                  value={formData.farm_crop_id}
                  onChange={(e) => setFormData({ ...formData, farm_crop_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="">Select Farm Crop ID</option>
                  {uniqueFarmCropIds.map((id) => (
                    <option key={id} value={id}>
                      Farm Crop #{id}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">Available from sales records</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fertilizer *
                </label>
                <select
                  required
                  value={formData.fert_id}
                  onChange={(e) => setFormData({ ...formData, fert_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="">Select a fertilizer</option>
                  {fertilizers.map((fert) => (
                    <option key={fert.fert_id} value={fert.fert_id}>
                      {fert.fert_name} ({fert.fert_type})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date *
                </label>
                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quantity (kg) *
                </label>
                <input
                  type="number"
                  required
                  step="0.01"
                  min="0.01"
                  value={formData.qty}
                  onChange={(e) => setFormData({ ...formData, qty: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Remarks
                </label>
                <textarea
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setFormData({ farm_crop_id: '', fert_id: '', date: '', qty: '', remarks: '' });
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary hover:bg-primary-dark text-white rounded-lg transition-colors"
                >
                  Apply Fertilizer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Fertilizers;

