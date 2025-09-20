import React from 'react';
import { Calendar, Users, Clock, CheckCircle } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  change?: string;
  changeType?: 'positive' | 'negative';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, change, changeType }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-gray-600">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        {change && (
          <p className={`text-sm mt-1 ${changeType === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
            {change}
          </p>
        )}
      </div>
      <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
        {icon}
      </div>
    </div>
  </div>
);

const DashboardStats: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <StatCard
        title="Today's Appointments"
        value={12}
        icon={<Calendar className="w-6 h-6 text-blue-600" />}
        change="+2 from yesterday"
        changeType="positive"
      />
      <StatCard
        title="Total Patients"
        value={1247}
        icon={<Users className="w-6 h-6 text-green-600" />}
        change="+15 this week"
        changeType="positive"
      />
      <StatCard
        title="Pending Appointments"
        value={8}
        icon={<Clock className="w-6 h-6 text-orange-600" />}
        change="-3 from yesterday"
        changeType="positive"
      />
      <StatCard
        title="Completed Today"
        value={4}
        icon={<CheckCircle className="w-6 h-6 text-purple-600" />}
        change="33% completion rate"
        changeType="positive"
      />
    </div>
  );
};

export default DashboardStats;