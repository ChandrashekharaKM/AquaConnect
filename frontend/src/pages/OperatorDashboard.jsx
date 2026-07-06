import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Truck, CheckCircle, XCircle, MapPin } from 'lucide-react';

const OperatorDashboard = () => {
  const { user } = useContext(AuthContext);
  const [tankers, setTankers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.token) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    try {
      // Fetch tankers for this operator
      const tankersRes = await fetch('http://localhost:5000/api/tankers/me', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (tankersRes.ok) {
        setTankers(await tankersRes.json());
      }

      // Fetch bookings for this operator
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

  const updateBookingStatus = async (id, status) => {
    try {
      const res = await fetch(`http://localhost:5000/api/bookings/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        },
        body: JSON.stringify({ status })
      });
      
      if (res.ok) {
        fetchData(); // Refresh list
      }
    } catch (error) {
      console.error(error);
      alert("Failed to update status");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Operator Dashboard</h1>
        <p className="text-slate-600 mt-1">Manage your tankers and bookings.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left Column: Tankers */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-slate-900">My Tankers</h2>
              <button className="text-sm font-medium text-brand-600 hover:text-brand-700">+ Add New</button>
            </div>
            
            {tankers.length === 0 ? (
              <p className="text-slate-500 text-sm">No tankers added yet.</p>
            ) : (
              <div className="space-y-4">
                {tankers.map(tanker => (
                  <div key={tanker.id} className="border border-slate-100 rounded-xl p-4 bg-slate-50">
                    <div className="flex justify-between items-start mb-2">
                      <div className="font-bold text-slate-900">{tanker.vehicleNumber}</div>
                      <div className={`px-2 py-1 text-xs font-semibold rounded-full ${tanker.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {tanker.isAvailable ? 'Available' : 'Busy'}
                      </div>
                    </div>
                    <div className="text-sm text-slate-600 mb-1">{tanker.capacityLiters}L • ₹{tanker.price}</div>
                    <div className="text-sm text-slate-500 flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {tanker.serviceArea}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Bookings */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-6">Recent Booking Requests</h2>
            
            {bookings.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No booking requests yet.</p>
            ) : (
              <div className="space-y-4">
                {bookings.map(booking => (
                  <div key={booking.id} className="border border-slate-100 rounded-xl p-5 hover:border-brand-200 transition-colors">
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-lg text-slate-900">{booking.resident?.name}</span>
                          <span className="text-slate-400">•</span>
                          <span className="text-brand-600 font-bold">₹{booking.amount}</span>
                        </div>
                        <div className="text-slate-600 text-sm mb-2">{booking.resident?.address}, {booking.resident?.areaPincode}</div>
                        <div className="text-slate-500 text-xs flex items-center gap-1">
                          <Truck className="h-3 w-3" />
                          {booking.tanker?.vehicleNumber} ({booking.tanker?.capacityLiters}L)
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-end gap-2">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full
                          ${booking.status === 'PENDING' ? 'bg-orange-100 text-orange-700' : 
                            booking.status === 'ACCEPTED' ? 'bg-blue-100 text-blue-700' : 
                            booking.status === 'ENROUTE' ? 'bg-indigo-100 text-indigo-700' : 
                            booking.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : 
                            'bg-slate-100 text-slate-700'}`}>
                          {booking.status}
                        </span>
                        
                        {booking.status === 'PENDING' && (
                          <div className="flex gap-2 mt-2">
                            <button onClick={() => updateBookingStatus(booking.id, 'ACCEPTED')} className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-colors">Accept</button>
                            <button onClick={() => updateBookingStatus(booking.id, 'CANCELLED')} className="bg-red-50 hover:bg-red-100 text-red-600 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors">Decline</button>
                          </div>
                        )}
                        {booking.status === 'ACCEPTED' && (
                          <button onClick={() => updateBookingStatus(booking.id, 'ENROUTE')} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-colors">Mark En Route</button>
                        )}
                        {booking.status === 'ENROUTE' && (
                          <button onClick={() => updateBookingStatus(booking.id, 'DELIVERED')} className="bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1">
                            <CheckCircle className="h-4 w-4" /> Delivered
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OperatorDashboard;
