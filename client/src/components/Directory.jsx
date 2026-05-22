import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Directory() {
  const navigate = useNavigate();
  
  // Pulling the student's specific memory from the Questionnaire
  const studentName = localStorage.getItem('name') || 'Student';
  const studyField = localStorage.getItem('studyField') || 'Your Field';
  const careerInterest = localStorage.getItem('careerInterest') || 'Your Industry';
  const mentorshipGoal = localStorage.getItem('mentorshipGoal') || 'Your Goal';

  const [consultants, setConsultants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedConsultant, setSelectedConsultant] = useState(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    fetchConsultants();
  }, []);

  const fetchConsultants = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/consultants'); // Adjust this URL if your route is named differently
      if (response.ok) {
        const data = await response.json();
        setConsultants(data);
      }
    } catch (err) {
      console.error('Failed to fetch experts', err);
    } finally {
      setIsLoading(false);
    }
  };

  // YOUR EXACT TIME SLOT GENERATOR!
  const getAvailableSlots = (availArray) => {
    // Fallback if no schedule is set or it's a string from an old test account
    if (!availArray || availArray.length === 0 || typeof availArray === 'string') return ['Request a Flexible Time'];
    
    let slots = [];
    if (availArray.includes('Weekdays (Morning)')) slots.push('Monday (9 AM - 12 PM)', 'Tuesday (9 AM - 12 PM)', 'Wednesday (9 AM - 12 PM)', 'Thursday (9 AM - 12 PM)', 'Friday (9 AM - 12 PM)');
    if (availArray.includes('Weekdays (Afternoon)')) slots.push('Monday (1 PM - 5 PM)', 'Tuesday (1 PM - 5 PM)', 'Wednesday (1 PM - 5 PM)', 'Thursday (1 PM - 5 PM)', 'Friday (1 PM - 5 PM)');
    if (availArray.includes('Weekdays (Evening)')) slots.push('Monday (6 PM - 9 PM)', 'Tuesday (6 PM - 9 PM)', 'Wednesday (6 PM - 9 PM)', 'Thursday (6 PM - 9 PM)', 'Friday (6 PM - 9 PM)');
    if (availArray.includes('Weekends (Morning)')) slots.push('Saturday (9 AM - 12 PM)', 'Sunday (9 AM - 12 PM)');
    if (availArray.includes('Weekends (Afternoon)')) slots.push('Saturday (1 PM - 5 PM)', 'Sunday (1 PM - 5 PM)');
    if (availArray.includes('Flexible')) slots.push('Request a Flexible Time');
    
    return slots;
  };

  // --- THE EXPANDED LOGIC-BASED EXPLAINER ---
  const getMatchReasoning = (field, career) => {
    const f = field.toLowerCase();
    const c = career.toLowerCase();

    // 1. Logic Tree for IT / Computer Science / Tech Degrees
    if (f.includes('computer') || f.includes('technology') || f.includes('it') || f.includes('software') || f.includes('information')) {
      if (c.includes('software')) return "Your technical background provides the foundational coding and systems architecture knowledge required to excel in Software Engineering.";
      if (c.includes('data')) return "Your degree equips you with the database management and analytical logic critical for a pivot into Data Science.";
      if (c.includes('law')) return "Your understanding of technology is highly sought after in Cyber Law, Intellectual Property, and Tech Policy.";
      if (c.includes('accounting') || c.includes('finance')) return "Your systems knowledge gives you a massive edge in FinTech, algorithmic trading, and IT auditing.";
      if (c.includes('medicine')) return "Your tech background is perfectly positioned for the rapidly growing fields of Health Informatics and Medical Technology.";
    }

    // 2. Logic Tree for Business / Commerce / Economics Degrees
    if (f.includes('business') || f.includes('commerce') || f.includes('accounting') || f.includes('finance') || f.includes('economics')) {
      if (c.includes('accounting') || c.includes('finance')) return "Your academic focus directly translates to the core competencies required for advanced Accounting and Finance roles.";
      if (c.includes('data')) return "Your business acumen combined with data analytics is a powerful combination for Financial Modeling and Business Intelligence.";
      if (c.includes('law')) return "A background in commerce is an excellent foundation for Corporate Law, Mergers & Acquisitions, and Tax Law.";
      if (c.includes('software')) return "Your understanding of business processes makes you an invaluable asset in developing enterprise software and FinTech solutions.";
    }

    // 3. Logic Tree for Science / Health / Pre-Med Degrees
    if (f.includes('biology') || f.includes('science') || f.includes('health') || f.includes('chemistry') || f.includes('medical')) {
      if (c.includes('medicine')) return "Your rigorous scientific coursework forms the exact foundation needed for Medical School and clinical practice.";
      if (c.includes('data')) return "Your research methodology and statistical training are perfect for Bio-statistics and Healthcare Data Science.";
      if (c.includes('law')) return "Your scientific expertise is highly valuable in Patent Law, Medical Malpractice, and Environmental Law.";
    }

    // 4. Logic Tree for Arts / Humanities / Pre-Law Degrees
    if (f.includes('arts') || f.includes('humanities') || f.includes('english') || f.includes('history') || f.includes('political')) {
      if (c.includes('law')) return "Your advanced reading, writing, and analytical skills are the fundamental building blocks for a successful career in Law.";
    }

    // 5. Dynamic Fallbacks
    if (c.includes('general')) {
      return `Your background in ${field} has equipped you with unique transferable skills that can be applied across various general management and consulting paths.`;
    }

    // The Ultimate Safety Net
    return `The core analytical and problem-solving skills developed during your ${field} studies provide a strong, unique perspective for a career in ${career}.`;
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const proceedToCheckout = () => {
    if (!selectedTime) return alert('Please select a time slot before continuing.');
    // Now passing the NOTE to the checkout page!
    navigate('/checkout', { state: { consultant: selectedConsultant, time: selectedTime, goal: mentorshipGoal, note: note } });
  };

  // The Matchmaker Logic: Puts perfect matches at the top of the list!
  const exactMatches = consultants.filter(c => c.specialty === careerInterest);
  const otherConsultants = consultants.filter(c => c.specialty !== careerInterest);

  return (
    <div className="min-h-screen bg-[#F5F5F7] font-sans text-neutral-900 pb-16">
      
      {/* Sleek Navigation */}
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-sm">C.</div>
            <span className="font-bold text-xl tracking-tight hidden sm:block">Student Workspace</span>
          </div>
          <button onClick={handleLogout} className="px-6 py-2.5 bg-neutral-100 text-neutral-900 text-sm font-bold rounded-full hover:bg-neutral-200 transition-colors">
            Sign Out
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 mt-10 space-y-8 animate-in fade-in duration-500">
        
        {/* --- MENTORSHIP BRIEF --- */}
        <div className="bg-black text-white p-8 md:p-12 rounded-[2.5rem] shadow-xl relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-xl text-neutral-300 font-medium max-w-3xl leading-relaxed">
              Based on your background in <span className="text-white font-bold">{studyField}</span>, we have curated experts in <span className="text-white font-bold">{careerInterest}</span> to help you with <span className="text-white font-bold">{mentorshipGoal}</span>.
            </p>
            {/* The Explainer Output */}
            <div className="mt-6 p-5 bg-white/10 rounded-2xl border border-white/20 backdrop-blur-sm">
              <p className="text-white font-bold text-sm uppercase tracking-widest mb-1 text-blue-400">Why this path?</p>
              <p className="text-neutral-200 font-medium">
                {getMatchReasoning(studyField, careerInterest)}
              </p>
            </div>
          </div>
        </div>

        {/* --- CONSULTANT DIRECTORY --- */}
        <div>
          <h2 className="text-2xl font-black tracking-tight mb-6 mt-12">Recommended Matches</h2>
          
          {isLoading ? (
            <div className="text-center py-12 font-bold text-neutral-400 animate-pulse">Loading Network...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              {/* Render Perfect Matches First */}
              {exactMatches.map((consultant, idx) => (
                <div key={`match-${idx}`} className="bg-white p-8 rounded-[2rem] border-2 border-blue-100 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                  <div>
                    <div className="inline-block px-3 py-1 bg-blue-50 text-blue-600 text-xs font-bold uppercase tracking-widest rounded-lg mb-4">Top Match</div>
                    <h3 className="text-2xl font-black tracking-tight mb-1">{consultant.name}</h3>
                    <p className="text-neutral-500 font-medium mb-6">{consultant.specialty}</p>
                  </div>
                  <button 
                    onClick={() => { setSelectedConsultant(consultant); setSelectedTime(''); }}
                    className="w-full py-3.5 bg-neutral-100 text-neutral-900 font-bold rounded-xl hover:bg-neutral-200 transition-colors"
                  >
                    View Schedule
                  </button>
                </div>
              ))}

              {/* Render Other Experts */}
              {otherConsultants.map((consultant, idx) => (
                <div key={`other-${idx}`} className="bg-white p-8 rounded-[2rem] border border-neutral-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
                  <div>
                    <h3 className="text-2xl font-black tracking-tight mb-1 mt-8">{consultant.name}</h3>
                    <p className="text-neutral-500 font-medium mb-6">{consultant.specialty}</p>
                  </div>
                  <button 
                    onClick={() => { setSelectedConsultant(consultant); setSelectedTime(''); }}
                    className="w-full py-3.5 bg-neutral-100 text-neutral-900 font-bold rounded-xl hover:bg-neutral-200 transition-colors"
                  >
                    View Schedule
                  </button>
                </div>
              ))}

              {consultants.length === 0 && !isLoading && (
                 <div className="col-span-full text-center py-12 px-4 bg-white rounded-3xl border border-neutral-200">
                   <h3 className="text-xl font-bold mb-2">No experts found.</h3>
                   <p className="text-neutral-500 font-medium">The admin needs to provision some consultants!</p>
                 </div>
              )}

            </div>
          )}
        </div>
      </main>

      {/* --- THE BOOKING MODAL --- */}
      {selectedConsultant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg p-8 md:p-10 rounded-[2.5rem] shadow-2xl relative">
            <button onClick={() => setSelectedConsultant(null)} className="absolute top-6 right-6 w-10 h-10 bg-neutral-100 rounded-full flex items-center justify-center text-neutral-500 hover:bg-neutral-200 transition-colors">✕</button>
            
            <div className="mb-8">
              <p className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-2">Book a Session</p>
              <h2 className="text-3xl font-black tracking-tight">{selectedConsultant.name}</h2>
              <p className="text-neutral-500 font-medium mt-1">{selectedConsultant.specialty}</p>
            </div>

           
            <div className="space-y-4 mb-8">
              <label className="text-sm font-bold text-neutral-600 ml-1">Select an Available Time</label>
              <select 
                value={selectedTime} 
                onChange={(e) => setSelectedTime(e.target.value)}
                className="w-full px-5 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black focus:outline-none transition-all font-medium text-lg text-neutral-800"
              >
                <option value="" disabled>Choose a slot...</option>
                {getAvailableSlots(selectedConsultant.availability).map((slot, idx) => (
                  <option key={idx} value={slot}>{slot}</option>
                ))}
              </select>
            </div>

            {/* --- THE NEW NOTE BOX IN THE MODAL --- */}
            <div className="space-y-2 mb-8">
              <label className="text-sm font-bold text-neutral-600 ml-1">Leave a Note (Optional)</label>
              <textarea 
                rows="3"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="E.g., I'd love to focus on my React portfolio..."
                className="w-full px-5 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black focus:outline-none font-medium resize-none text-neutral-800"
              />
            </div>

            <button 
              onClick={proceedToCheckout} 
              className="w-full px-8 py-5 bg-black text-white text-lg font-bold rounded-2xl hover:bg-neutral-800 transition-transform shadow-md"
            >
              Continue to Checkout
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default Directory;