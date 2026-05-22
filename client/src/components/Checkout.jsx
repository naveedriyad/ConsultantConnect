import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();
  
  // 1. DYNAMICALLY GRAB THE DATA FROM THE DIRECTORY!
  const { consultant, time, goal, note: initialNote } = location.state || {};

  // If the student somehow navigated here directly without picking a consultant, send them back
  if (!consultant) {
    navigate('/directory');
    return null;
  }

  const [isLoading, setIsLoading] = useState(false);
  const studentName = localStorage.getItem('name');

  const [note, setNote] = useState(initialNote || '');

  const handlePayment = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/book', { // MAKE SURE THIS MATCHES YOUR BACKEND ROUTE!
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: studentName,
          consultantName: consultant.name, // Real Consultant Name
          consultantEmail: consultant.email || 'system-fallback@connecthub.com', 
          requestedTime: time,             // Real Time Slot
          mentorshipGoal: goal,
          note: note        // Real Goal
        })
      });

      if (response.ok) {
        alert('Payment Verified & Booking Saved! An email has been sent to the expert.');
        navigate('/dashboard');
      } else {
        const data = await response.json();
        alert(data.msg || 'Booking failed. Check backend terminal for details.');
      }
    } catch (err) {
      console.error(err);
      alert('Server Error. Ensure your Node.js backend is running!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] font-sans text-neutral-900 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl bg-white rounded-[2.5rem] border border-neutral-200 shadow-xl overflow-hidden flex flex-col md:flex-row">
        
        {/* --- LEFT: DYNAMIC RECEIPT --- */}
        <div className="bg-black text-white p-10 md:p-14 md:w-5/12 flex flex-col justify-between">
          <div>
            <p className="text-neutral-400 font-bold text-sm uppercase tracking-wider mb-8">Order Summary</p>
            <h2 className="text-3xl font-black tracking-tight mb-2">Mentorship Session</h2>
            
            <div className="mt-8 space-y-6">
              <div>
                <p className="text-neutral-500 text-sm font-bold uppercase tracking-widest mb-1">Expert</p>
                <p className="text-xl font-bold">{consultant.name}</p> 
                <p className="text-blue-400 font-medium text-sm">{consultant.specialty}</p>
              </div>
              
              <div>
                <p className="text-neutral-500 text-sm font-bold uppercase tracking-widest mb-1">Date & Time</p>
                <p className="text-xl font-bold">{time}</p>
              </div>
            </div>
          </div>
          
          <div className="mt-12 pt-8 border-t border-neutral-800 flex justify-between items-end">
            <span className="text-neutral-400 font-bold text-lg">Total Due</span>
            <span className="text-4xl font-black">$150.00</span>
          </div>
        </div>

        {/* --- RIGHT: PAYMENT FORM --- */}
        <div className="p-10 md:p-14 md:w-7/12">
          <h2 className="text-2xl font-black tracking-tight mb-8">Secure Checkout</h2>
          
          <form onSubmit={handlePayment} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-neutral-600">Cardholder Name</label>
              <input type="text" required defaultValue={studentName} className="w-full px-5 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black focus:outline-none font-medium" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-neutral-600">Card Number</label>
              <input type="text" required placeholder="0000 0000 0000 0000" maxLength="19" className="w-full px-5 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black focus:outline-none font-medium tracking-widest" />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-neutral-600">Expiry (MM/YY)</label>
                <input type="text" required placeholder="12/26" maxLength="5" className="w-full px-5 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black focus:outline-none font-medium text-center" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-neutral-600">CVC</label>
                <input type="text" required placeholder="123" maxLength="4" className="w-full px-5 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black focus:outline-none font-medium text-center tracking-widest" />
              </div>
            </div>
            <div className="space-y-2 mt-4">
              <label className="text-sm font-bold text-neutral-600">Note for the Consultant (Optional)</label>
              <textarea 
                rows="3" 
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Hi! I'd love to focus our session on my recent React project..." 
                className="w-full px-5 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black focus:outline-none font-medium resize-none" 
              />
            </div>

            <button type="submit" disabled={isLoading} className="w-full mt-4 px-6 py-5 bg-blue-600 text-white text-lg font-bold rounded-2xl hover:bg-blue-700 transition-transform shadow-md disabled:opacity-50">
              {isLoading ? 'Processing Secure Payment...' : 'Pay $150.00 & Book Session'}
            </button>
            <button type="button" onClick={() => navigate('/directory')} className="w-full mt-2 py-4 text-neutral-500 font-bold hover:text-black transition-colors">
              Cancel & Return to Directory
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Checkout;