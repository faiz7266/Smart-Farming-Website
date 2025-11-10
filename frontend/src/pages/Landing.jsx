import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        <div className="mb-8">
          <h1 className="text-6xl mb-4">🌾</h1>
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            Smart Farming
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            Crop Management System
          </p>
          <p className="text-gray-500">
            Manage farmers, farms, crops, fertilizers, and sales all in one place
          </p>
        </div>

        <div className="mt-12">
          <button
            onClick={() => navigate('/dashboard')}
            className="
              inline-flex items-center gap-2
              bg-primary hover:bg-primary-dark
              text-white font-semibold
              px-8 py-4 rounded-lg
              shadow-lg hover:shadow-xl
              transition-all duration-200
              text-lg
            "
          >
            Enter Dashboard
            <ArrowRight size={20} />
          </button>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="font-semibold text-gray-800 mb-2">👥 Farmers</h3>
            <p className="text-sm text-gray-600">
              Manage farmer profiles and contact information
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="font-semibold text-gray-800 mb-2">🚜 Farms</h3>
            <p className="text-sm text-gray-600">
              Track farm locations, sizes, and soil types
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="font-semibold text-gray-800 mb-2">📊 Analytics</h3>
            <p className="text-sm text-gray-600">
              View insights and reports on your farming operations
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Landing;

