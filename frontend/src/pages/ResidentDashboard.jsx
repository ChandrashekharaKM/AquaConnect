import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Search, MapPin, Droplet, Star, Clock, CheckCircle } from 'lucide-react';

const ResidentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [tankers, setTankers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('search'); // 'search' or 'bookings'
  const [searchArea, setSearchArea] = useState('');

  // Mock fetch initially since we might not have the DB running
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch tankers
      const tankersRes = await fetch(`http://localhost:5000/api/tankers${searchArea ? `?area=${searchArea}` : ''}`);
      if (tankersRes.ok) {
        const data = await tankersRes.json();
        setTankers(data);
      } else {
        // Fallback mock data if server fails
        setTankers([
          { id: '1', vehicleNumber: 'KA-01-AB-1234', capacityLiters: 5000, price: 1200, serviceArea: 'Whitefield', operator: { name: 'Raju Water Supply' } },
          { id: '2', vehicleNumber: 'KA-03-XY-9876', capacityLiters: 2000, price: 600, serviceArea: 'Whitefield', operator: { name: 'Kaveri Tankers' } },
        ]);
      }

      // Fetch bookings
      if (user && user.token) {
        const bookingsRes = await fetch('http://localhost:5000/api/bookings', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        if (bookingsRes.ok) {
          const data = await bookingsRes.json();
          setBookings(data);
        }
      }
    } catch (error) {
      console.error(error);
      // Fallback mocks
      if(tankers.length === 0) {
          setTankers([
              { id: '1', vehicleNumber: 'KA-01-AB-1234', capacityLiters: 5000, price: 1200, serviceArea: 'Whitefield', operator: { name: 'Raju Water Supply' } },
              { id: '2', vehicleNumber: 'KA-03-XY-9876', capacityLiters: 2000, price: 600, serviceArea: 'Whitefield', operator: { name: 'Kaveri Tankers' } },
          ]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (tanker) => {
    if (!user) {
        alert("Please login to book");
        return;
    }
    const confirmBooking = window.confirm(`Book ${tanker.capacityLiters}L from ${tanker.operator?.name || 'Tanker'} for ₹${tanker.price}?`);
    if (confirmBooking) {
      try {
        const res = await fetch('http://localhost:5000/api/bookings', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`
          },
          body: JSON.stringify({
            tankerId: tanker.id,
            amount: tanker.price
          })
        });
        if (res.ok) {
          alert("Booking successful!");
          fetchData(); // Refresh bookings
          setActiveTab('bookings');
        } else {
          alert("Booking failed. Please try again.");
        }
      } catch (err) {
          // Mock success if no backend
          alert("Mock Booking successful! (Backend not responding)");
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome, {user?.name || 'Resident'}</h1>
          <p className="text-slate-600 mt-1">Find and track water deliveries to your location.</p>
        </div>
        
        <div className="flex bg-white rounded-lg shadow-sm p-1 border border-slate-200">
          <button
            onClick={() => setActiveTab('search')}
            className={`px-6 py-2 rounded-md font-medium text-sm transition-colors ${
              activeTab === 'search' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Find Tankers
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-6 py-2 rounded-md font-medium text-sm transition-colors ${
              activeTab === 'bookings' ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            My Bookings
          </button>
        </div>
      </div>

      {activeTab === 'search' && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex gap-4">
            <div className="relative flex-1">
              <MapPin className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
              <input
                type="text"
                placeholder="Enter your area (e.g., Whitefield, HSR Layout)"
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                value={searchArea}
                onChange={(e) => setSearchArea(e.target.value)}
              />
            </div>
            <button 
                onClick={fetchData}
                className="bg-brand-600 hover:bg-brand-700 text-white px-6 py-3 rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <Search className="h-5 w-5" />
              Search
            </button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tankers.map((tanker) => (
              <div key={tanker.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">{tanker.operator?.name || 'Independent Operator'}</h3>
                    <div className="flex items-center text-sm text-slate-500 mt-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                      <span>4.8 (120 deliveries)</span>
                    </div>
                  </div>
                  <div className="bg-brand-50 text-brand-700 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1">
                    <Droplet className="h-4 w-4" />
                    {tanker.capacityLiters}L
                  </div>
                </div>
                
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Service Area</span>
                    <span className="font-medium text-slate-900">{tanker.serviceArea}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Est. Arrival</span>
                    <span className="font-medium text-slate-900">45 - 60 mins</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                    <span className="text-slate-500">Price</span>
                    <span className="text-2xl font-bold text-slate-900">₹{tanker.price}</span>
                  </div>
                </div>

                <button 
                    onClick={() => handleBook(tanker)}
                    className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-xl font-medium transition-colors"
                >
                  Book Now
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'bookings' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          {bookings.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <Clock className="h-12 w-12 mx-auto text-slate-300 mb-4" />
              <p>You have no bookings yet.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 font-semibold text-slate-600 text-sm uppercase">Tanker</th>
                  <th className="px-6 py-4 font-semibold text-slate-600 text-sm uppercase">Date</th>
                  <th className="px-6 py-4 font-semibold text-slate-600 text-sm uppercase">Amount</th>
                  <th className="px-6 py-4 font-semibold text-slate-600 text-sm uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{booking.tanker?.operator?.name || 'Operator'}</div>
                      <div className="text-sm text-slate-500">{booking.tanker?.capacityLiters || 0}L Capacity</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-900">
                      ₹{booking.amount}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold
                        ${booking.status === 'PENDING' ? 'bg-orange-100 text-orange-700' : 
                          booking.status === 'ACCEPTED' ? 'bg-blue-100 text-blue-700' : 
                          booking.status === 'ENROUTE' ? 'bg-indigo-100 text-indigo-700' : 
                          booking.status === 'DELIVERED' ? 'bg-green-100 text-green-700' : 
                          'bg-red-100 text-red-700'}`}>
                        {booking.status === 'DELIVERED' && <CheckCircle className="h-3 w-3" />}
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
};

export default ResidentDashboard;
