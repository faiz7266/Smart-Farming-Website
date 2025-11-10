import { useState, useEffect } from 'react';
import { getSales, getCrops } from '../services/api';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const Analytics = () => {
  const [sales, setSales] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start: '',
    end: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [salesRes, cropsRes] = await Promise.all([
        getSales(),
        getCrops(),
      ]);
      setSales(salesRes.data || []);
      setCrops(cropsRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch analytics data');
    } finally {
      setLoading(false);
    }
  };

  const filterSalesByDate = () => {
    if (!dateRange.start || !dateRange.end) return sales;
    return sales.filter((sale) => {
      const saleDate = new Date(sale.sale_date);
      const start = new Date(dateRange.start);
      const end = new Date(dateRange.end);
      return saleDate >= start && saleDate <= end;
    });
  };

  const filteredSales = filterSalesByDate();

  // Sales trends over time
  const salesByDate = filteredSales.reduce((acc, sale) => {
    const date = new Date(sale.sale_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    if (!acc[date]) {
      acc[date] = { date, revenue: 0, quantity: 0 };
    }
    acc[date].revenue += parseFloat(sale.total_amount || 0);
    acc[date].quantity += parseFloat(sale.qty_kg || 0);
    return acc;
  }, {});

  const salesTrendData = Object.values(salesByDate).sort((a, b) => new Date(a.date) - new Date(b.date));

  // Crop yield comparison (using sales as proxy)
  const cropRevenue = filteredSales.reduce((acc, sale) => {
    const cropName = sale.crop_name || 'Unknown';
    if (!acc[cropName]) {
      acc[cropName] = { name: cropName, revenue: 0, quantity: 0 };
    }
    acc[cropName].revenue += parseFloat(sale.total_amount || 0);
    acc[cropName].quantity += parseFloat(sale.qty_kg || 0);
    return acc;
  }, {});

  const cropComparisonData = Object.values(cropRevenue);

  // Revenue by buyer
  const buyerRevenue = filteredSales.reduce((acc, sale) => {
    const buyer = sale.buyer_name || 'Unknown';
    if (!acc[buyer]) {
      acc[buyer] = 0;
    }
    acc[buyer] += parseFloat(sale.total_amount || 0);
    return acc;
  }, {});

  const buyerData = Object.entries(buyerRevenue).map(([name, value]) => ({
    name,
    value: parseFloat(value.toFixed(2)),
  }));

  const COLORS = ['#3CB371', '#90EE90', '#2E8B57', '#98FB98', '#00FA9A', '#32CD32', '#228B22'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Analytics & Reports</h1>
          <p className="text-gray-600 mt-1">Comprehensive insights into your farming operations</p>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex items-center gap-4">
          <Calendar className="text-primary" size={20} />
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Sales</p>
              <p className="text-2xl font-bold text-gray-800 mt-2">
                {filteredSales.length}
              </p>
            </div>
            <TrendingUp className="text-primary" size={32} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-800 mt-2">
                ₹{filteredSales.reduce((sum, s) => sum + parseFloat(s.total_amount || 0), 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </p>
            </div>
            <TrendingUp className="text-primary" size={32} />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total Quantity</p>
              <p className="text-2xl font-bold text-gray-800 mt-2">
                {filteredSales.reduce((sum, s) => sum + parseFloat(s.qty_kg || 0), 0).toFixed(2)} kg
              </p>
            </div>
            <TrendingUp className="text-primary" size={32} />
          </div>
        </div>
      </div>

      {/* Sales Trends Chart */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Sales Trends Over Time</h2>
        {salesTrendData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#3CB371" strokeWidth={2} name="Revenue (₹)" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-64 text-gray-500">
            No sales data available for the selected date range
          </div>
        )}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Crop Revenue Comparison */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Revenue by Crop</h2>
          {cropComparisonData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={cropComparisonData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
                <Legend />
                <Bar dataKey="revenue" fill="#3CB371" name="Revenue (₹)" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No data available
            </div>
          )}
        </div>

        {/* Revenue by Buyer */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Revenue by Buyer</h2>
          {buyerData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={buyerData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {buyerData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No buyer data available
            </div>
          )}
        </div>
      </div>

      {/* Crop Quantity Comparison */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Quantity Sold by Crop</h2>
        {cropComparisonData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={cropComparisonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => `${value} kg`} />
              <Legend />
              <Bar dataKey="quantity" fill="#90EE90" name="Quantity (kg)" />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex items-center justify-center h-64 text-gray-500">
            No data available
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;

