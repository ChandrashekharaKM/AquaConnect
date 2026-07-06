import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Users, Truck, Activity, CheckCircle } from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.token) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      // Fetch all users
      const usersRes = await fetch('http://localhost:5000/api/users', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (usersRes.ok) {
        setUsers(await usersRes.json());
      }

      // Fetch all bookings for platform analytics
      const bookingsRes = await fetch('http://localhost:5000/api/bookings', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (bookingsRes.ok) {
        setBookings(await bookingsRes.json());
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getStats = () => {
    const totalRevenue = bookings.filter(b => b.status === 'DELIVERED').reduce((acc, curr) => acc + curr.amount, 0);
    const platformCommission = totalRevenue * 0.05; // 5% mock commission
    const totalOperators = users.filter(u => u.role === 'OPERATOR').length;
    const totalResidents = users.filter(u => u.role === 'RESIDENT').length;

    return { totalRevenue, platformCommission, totalOperators, totalResidents };
  };

  const stats = getStats();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Admin Control Panel</h1>
        <p className="text-slate-600 mt-1">Platform overview and analytics.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="bg-blue-50 p-3 rounded-xl text-blue-600"><Users className="h-6 w-6" /></div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Residents</p>
              <h3 className="text-2xl font-bold text-slate-900">{stats.totalResidents}</h3>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="bg-orange-50 p-3 rounded-xl text-orange-600"><Truck className="h-6 w-6" /></div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Operators</p>
              <h3 className="text-2xl font-bold text-slate-900">{stats.totalOperators}</h3>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <div className="bg-green-50 p-3 rounded-xl text-green-600"><Activity className="h-6 w-6" /></div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Bookings</p>
              <h3 className="text-2xl font-bold text-slate-900">{bookings.length}</h3>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-brand-200 bg-brand-50">
          <div className="flex flex-col">
            <p className="text-sm font-medium text-brand-600 mb-1">Est. Platform Revenue (5%)</p>
            <h3 className="text-3xl font-bold text-slate-900">₹{stats.platformCommission.toFixed(2)}</h3>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Recent Platform Bookings */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Recent Bookings (City-wide)</h2>
          {bookings.slice(0, 5).map(booking => (
            <div key={booking.id} className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0">
              <div>
                <p className="font-semibold text-slate-900">{booking.resident?.name} → {booking.tanker?.operator?.name}</p>
                <p className="text-xs text-slate-500">{new Date(booking.createdAt).toLocaleString()}</p>
              </div>
              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${booking.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'}`}>
                {booking.status}
              </span>
            </div>
          ))}
          {bookings.length === 0 && <p className="text-slate-500 text-sm">No bookings yet.</p>}
        </div>

        {/* User Verification / Management */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Recent Users</h2>
          {users.slice(0, 5).map(u => (
            <div key={u.id} className="flex justify-between items-center py-3 border-b border-slate-100 last:border-0">
              <div>
                <p className="font-semibold text-slate-900">{u.name}</p>
                <p className="text-xs text-slate-500">{u.phone}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-2 py-1 text-xs font-semibold rounded-md ${u.role === 'OPERATOR' ? 'bg-orange-100 text-orange-700' : u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                  {u.role}
                </span>
                {u.role === 'OPERATOR' && (
                  <button className="text-brand-600 hover:text-brand-800" title="Verify Operator">
                    <CheckCircle className="h-5 w-5" />
                  </button>
                )}
              </div>
            </div>
          ))}
          {users.length === 0 && <p className="text-slate-500 text-sm">No users yet.</p>}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
