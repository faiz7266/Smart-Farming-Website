import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getSales, getCrops } from '../services/api';
import { Link } from 'react-router-dom';
import { Users, Tractor, DollarSign, TrendingUp, ArrowRight } from 'lucide-react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { dashboardStats, fetchDashboardStats } = useApp();
  const [salesData, setSalesData] = useState([]);
  const [cropData, setCropData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [salesRes, cropsRes] = await Promise.all([
          getSales(),
          getCrops(),
        ]);

        const sales = salesRes.data || [];
        const crops = cropsRes.data || [];

        // Process sales data for charts
        const cropSalesMap = {};
        sales.forEach((sale) => {
          const cropName = sale.crop_name || 'Unknown';
          cropSalesMap[cropName] = (cropSalesMap[cropName] || 0) + parseFloat(sale.total_amount || 0);
        });

        const cropChartData = Object.entries(cropSalesMap).map(([name, value]) => ({
          name,
          value: parseFloat(value.toFixed(2)),
        }));

        setSalesData(sales);
        setCropData(cropChartData);
        // Refresh dashboard stats after fetching sales data
        fetchDashboardStats();
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const COLORS = ['#3CB371', '#90EE90', '#2E8B57', '#98FB98', '#00FA9A', '#32CD32'];

  const stats = [
    {
      title: 'Total Farmers',
      value: dashboardStats.farmerCount,
      icon: Users,
      color: 'bg-blue-500',
      link: '/farmers',
    },
    {
      title: 'Total Farms',
      value: dashboardStats.farmCount,
      icon: Tractor,
      color: 'bg-green-500',
      link: '/farms',
    },
    {
      title: 'Total Revenue',
      value: `₹${(dashboardStats.totalRevenue || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'bg-primary',
      link: '/sales',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of your farming operations</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.title}
              to={stat.link}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-800 mt-2">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="text-white" size={24} />
                </div>
              </div>
              <div className="mt-4 flex items-center text-primary text-sm font-medium">
                View Details <ArrowRight size={16} className="ml-1" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Crop Sales Distribution */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Revenue by Crop
          </h2>
          {cropData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={cropData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {cropData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No sales data available
            </div>
          )}
        </div>

        {/* Sales Bar Chart */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Crop Revenue Comparison
          </h2>
          {cropData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={cropData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
                <Legend />
                <Bar dataKey="value" fill="#3CB371" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-64 text-gray-500">
              No sales data available
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/farmers"
            className="p-4 border-2 border-gray-200 rounded-lg hover:border-primary hover:bg-green-50 transition-colors text-center"
          >
            <Users className="mx-auto mb-2 text-primary" size={24} />
            <p className="text-sm font-medium">Add Farmer</p>
          </Link>
          <Link
            to="/farms"
            className="p-4 border-2 border-gray-200 rounded-lg hover:border-primary hover:bg-green-50 transition-colors text-center"
          >
            <Tractor className="mx-auto mb-2 text-primary" size={24} />
            <p className="text-sm font-medium">Add Farm</p>
          </Link>
          <Link
            to="/sales"
            className="p-4 border-2 border-gray-200 rounded-lg hover:border-primary hover:bg-green-50 transition-colors text-center"
          >
            <DollarSign className="mx-auto mb-2 text-primary" size={24} />
            <p className="text-sm font-medium">Record Sale</p>
          </Link>
          <Link
            to="/analytics"
            className="p-4 border-2 border-gray-200 rounded-lg hover:border-primary hover:bg-green-50 transition-colors text-center"
          >
            <TrendingUp className="mx-auto mb-2 text-primary" size={24} />
            <p className="text-sm font-medium">View Reports</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

