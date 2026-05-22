import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useNavigate } from 'react-router-dom';

function AdminDashboard() {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const [newConsultant, setNewConsultant] = useState({
    name: '',
    email: '',
    password: '',
    specialty: 'Software Engineering',
    availability: 'Weekdays (Morning)'
  });

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/analytics');
      const data = await response.json();
      if (response.ok) setAnalytics(data);
    } catch (err) {
      console.error('Failed to fetch analytics', err);
    }
  };

  const handleCreateConsultant = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newConsultant, role: 'Consultant' }) 
      });
      
      const data = await response.json();
      if (response.ok) {
        alert('Consultant spawned successfully! 🚀');
        fetchAnalytics(); 
        setNewConsultant({ ...newConsultant, name: '', email: '', password: '' });
      } else {
        alert(data.msg || 'Failed to create consultant');
      }
    } catch (err) {
      alert('Server error connecting to database.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] font-sans text-neutral-900 pb-12">
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center font-bold text-lg">C.</div>
            <span className="font-bold text-xl tracking-tight hidden sm:block">Admin Command Center</span>
          </div>
          <button onClick={handleLogout} className="px-5 py-2.5 bg-neutral-100 text-neutral-900 text-sm font-bold rounded-full hover:bg-neutral-200 transition-colors">
            Sign Out
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 mt-10 space-y-8 animate-in fade-in duration-500">
        
        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-8 rounded-[2rem] border border-neutral-200 shadow-sm">
            <p className="text-sm font-bold text-neutral-400 uppercase tracking-widest mb-2">Total Students</p>
            <p className="text-5xl font-black">{analytics?.users.find(u => u.name === 'Students')?.count || 0}</p>
          </div>
          <div className="bg-white p-8 rounded-[2rem] border border-neutral-200 shadow-sm">
            <p className="text-sm font-bold text-neutral-400 uppercase tracking-widest mb-2">Active Consultants</p>
            <p className="text-5xl font-black text-blue-600">{analytics?.users.find(u => u.name === 'Consultants')?.count || 0}</p>
          </div>
          <div className="bg-white p-8 rounded-[2rem] border border-neutral-200 shadow-sm">
            <p className="text-sm font-bold text-neutral-400 uppercase tracking-widest mb-2">Sessions Booked</p>
            <p className="text-5xl font-black text-green-600">{analytics?.totalAppointments || 0}</p>
          </div>
        </div>

        {/* Growth Chart */}
        {analytics && analytics.trendData && (
          <div className="bg-white p-8 rounded-[2rem] border border-neutral-200 shadow-sm">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="text-2xl font-bold tracking-tight">Platform Growth</h3>
                <p className="text-neutral-500 font-medium text-sm mt-1">Trailing 6-month user acquisition trend</p>
              </div>
            </div>
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.trendData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5E5" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#A3A3A3', fontSize: 12, fontWeight: 600 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#A3A3A3', fontSize: 12, fontWeight: 600 }} />
                  <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }} cursor={{ stroke: '#E5E5E5', strokeWidth: 2, strokeDasharray: '5 5' }} />
                  <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px', fontSize: '14px', fontWeight: '600' }} />
                  <Line type="monotone" name="Active Students" dataKey="Students" stroke="#000000" strokeWidth={4} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 8 }} />
                  <Line type="monotone" name="Verified Consultants" dataKey="Consultants" stroke="#3B82F6" strokeWidth={4} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Create Consultant Form */}
        <div className="bg-white p-8 md:p-10 rounded-[2.5rem] border border-neutral-200 shadow-sm max-w-3xl">
          <div className="mb-8">
            <h2 className="text-3xl font-black tracking-tight mb-2">Network Expansion</h2>
            <p className="text-neutral-500 font-medium">Provision a new consultant account for the directory.</p>
          </div>

          <form onSubmit={handleCreateConsultant} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-neutral-600 ml-1">Full Name</label>
                <input type="text" required value={newConsultant.name} onChange={(e) => setNewConsultant({...newConsultant, name: e.target.value})} className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-black focus:outline-none transition-all" placeholder="Dr. Sarah Connor" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-neutral-600 ml-1">Email Address</label>
                <input type="email" required value={newConsultant.email} onChange={(e) => setNewConsultant({...newConsultant, email: e.target.value})} className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-black focus:outline-none transition-all" placeholder="sarah@connecthub.com" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-bold text-neutral-600 ml-1">Temporary Password</label>
              <input type="password" required value={newConsultant.password} onChange={(e) => setNewConsultant({...newConsultant, password: e.target.value})} className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-black focus:outline-none transition-all" placeholder="••••••••" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-neutral-600 ml-1">Industry Specialty</label>
                <select value={newConsultant.specialty} onChange={(e) => setNewConsultant({...newConsultant, specialty: e.target.value})} className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-black focus:outline-none transition-all font-medium text-neutral-800">
                  <option value="Software Engineering">Software Engineering</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Product Management">Product Management</option>
                  <option value="Digital Marketing">Digital Marketing</option>
                  <option value="UI/UX Design">UI/UX Design</option>
                  <option value="Business Strategy">Business Strategy</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-bold text-neutral-600 ml-1">Availability Schedule</label>
                <select value={newConsultant.availability} onChange={(e) => setNewConsultant({...newConsultant, availability: e.target.value})} className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-black focus:outline-none transition-all font-medium text-neutral-800">
                  <option value="Weekdays (Morning)">Weekdays (Morning)</option>
                  <option value="Weekdays (Afternoon)">Weekdays (Afternoon)</option>
                  <option value="Weekdays (Evening)">Weekdays (Evening)</option>
                  <option value="Weekends (Morning)">Weekends (Morning)</option>
                  <option value="Weekends (Afternoon)">Weekends (Afternoon)</option>
                  <option value="Flexible">Flexible / On-Demand</option>
                </select>
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="w-full mt-6 px-6 py-4 bg-black text-white font-bold rounded-xl hover:bg-neutral-800 transition-transform shadow-md disabled:opacity-70">
              {isLoading ? 'Provisioning Account...' : 'Deploy Consultant Profile'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default AdminDashboard;