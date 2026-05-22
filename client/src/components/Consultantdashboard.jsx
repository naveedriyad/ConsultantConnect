import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function ConsultantDashboard() {
  const navigate = useNavigate();
  const consultantName = localStorage.getItem('name');
  
  const [appointments, setAppointments] = useState([]);
  const [availability, setAvailability] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/auth/consultant-data/${consultantName}`);
      const data = await response.json();
      if (response.ok) {
        setAppointments(data.appointments);
        setAvailability(data.consultant.availability || 'Flexible');
      }
    } catch (err) {
      console.error('Failed to load dashboard', err);
    }
  };

  const handleUpdateAvailability = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const response = await fetch('http://localhost:5000/api/auth/update-availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: consultantName, availability })
      });
      if (response.ok) {
        alert('Schedule successfully updated! Students will now see these times.');
      }
    } catch (err) {
      alert('Error updating schedule.');
    } finally {
      setIsUpdating(false);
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
            <span className="font-bold text-xl tracking-tight hidden sm:block">Consultant Workspace</span>
          </div>
          <button onClick={handleLogout} className="px-5 py-2.5 bg-neutral-100 text-neutral-900 text-sm font-bold rounded-full hover:bg-neutral-200 transition-colors">
            Sign Out
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-black text-white p-8 rounded-[2rem] shadow-lg">
              <p className="text-neutral-400 font-bold text-sm uppercase tracking-wider mb-2">Expert Portal</p>
              <h2 className="text-3xl font-black tracking-tight mb-2">Welcome back,<br />{consultantName}.</h2>
              <p className="text-neutral-400 font-medium mt-6">You have {appointments.length} total sessions booked.</p>
            </div>

            <div className="bg-white p-8 rounded-[2rem] border border-neutral-200 shadow-sm">
              <h3 className="text-xl font-bold tracking-tight mb-4">Set Your Hours</h3>
              <p className="text-sm text-neutral-500 font-medium mb-6">Choose when students can book you. This instantly updates your profile on the Directory.</p>
              <form onSubmit={handleUpdateAvailability} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {['Weekdays (Morning)', 'Weekdays (Afternoon)', 'Weekdays (Evening)', 'Weekends (Morning)', 'Weekends (Afternoon)', 'Flexible'].map((time) => (
                    <label key={time} className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-3 font-medium ${availability.includes(time) ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-neutral-200 bg-white hover:border-neutral-300'}`}>
                      <input 
                        type="checkbox" 
                        checked={availability.includes(time)}
                        onChange={() => {
                          if (availability.includes(time)) setAvailability(availability.filter(t => t !== time));
                          else setAvailability([...availability, time]);
                        }}
                        className="w-5 h-5 accent-blue-600"
                      />
                      {time}
                    </label>
                  ))}
                </div>
                <button type="submit" disabled={isUpdating} className="w-full py-4 bg-blue-600 text-white text-lg font-bold rounded-2xl shadow-md hover:bg-blue-700 transition-colors">
                  {isUpdating ? 'Saving...' : 'Update Schedule'}
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white p-8 md:p-10 rounded-[2.5rem] border border-neutral-200 shadow-sm">
            <h2 className="text-2xl font-bold tracking-tight mb-8">Upcoming Sessions</h2>
            
            {appointments.length === 0 ? (
              <div className="text-center py-12 px-4 bg-neutral-50 rounded-3xl border border-neutral-200">
                <div className="text-5xl mb-4">📅</div>
                <h3 className="text-xl font-bold mb-2">No bookings yet</h3>
                <p className="text-neutral-500 font-medium">When a student books a session, their dossier will appear here.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {appointments.map((appt, idx) => (
                  <div key={idx} className="p-6 rounded-2xl border-2 border-neutral-100 hover:border-blue-200 transition-colors bg-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-1">{appt.requestedTime}</p>
                      <h4 className="text-xl font-bold">{appt.studentName}</h4>
                      <p className="text-neutral-500 text-sm font-medium mt-1">Goal: {appt.mentorshipGoal}</p>
                    </div>
                    <button 
                      onClick={() => setSelectedStudent(appt)}
                      className="px-6 py-3 bg-neutral-100 text-neutral-900 font-bold rounded-xl hover:bg-neutral-200 transition-colors text-sm w-full md:w-auto whitespace-nowrap"
                    >
                      View Full Dossier
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg p-8 md:p-10 rounded-[2.5rem] shadow-2xl relative">
            <button onClick={() => setSelectedStudent(null)} className="absolute top-6 right-6 w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center text-neutral-500 hover:bg-neutral-200">✕</button>
            <div className="mb-8">
              <p className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-2">Student Profile</p>
              <h2 className="text-3xl font-black tracking-tight">{selectedStudent.studentName}</h2>
              <p className="text-neutral-500 font-medium mt-1">{selectedStudent.studyField}</p>
            </div>
            <div className="space-y-6">
              <div className="bg-neutral-50 p-5 rounded-2xl border border-neutral-100">
                <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-1">Requested Time</p>
                <p className="font-bold text-lg">{selectedStudent.requestedTime}</p>
              </div>
              <div className="bg-neutral-50 p-5 rounded-2xl border border-neutral-100">
                <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-1">Primary Goal</p>
                <p className="font-bold text-lg">{selectedStudent.mentorshipGoal}</p>
              </div>
              <div className="bg-blue-50 p-5 rounded-2xl border border-blue-100">
                <p className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-2">Direct Message</p>
                <p className="text-blue-900 italic font-medium">"{selectedStudent.studentNote || 'No specific note provided.'}"</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ConsultantDashboard;