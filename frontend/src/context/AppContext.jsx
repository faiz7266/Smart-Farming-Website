import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getDashboardStats } from '../services/api';
import toast from 'react-hot-toast';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [dashboardStats, setDashboardStats] = useState({
    farmerCount: 0,
    farmCount: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(false);

  const fetchDashboardStats = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getDashboardStats();
      setDashboardStats({
        farmerCount: response.data.farmerCount || 0,
        farmCount: response.data.farmCount || 0,
        totalRevenue: response.data.totalRevenue || 0,
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      toast.error('Failed to fetch dashboard statistics');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardStats();
  }, [fetchDashboardStats]);

  return (
    <AppContext.Provider
      value={{
        dashboardStats,
        loading,
        fetchDashboardStats,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

