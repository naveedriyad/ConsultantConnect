import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function StudentDashboard() {
  const navigate = useNavigate();
  const studentName = localStorage.getItem('name') || 'Student';
  
  // Local state for personalization
  const [studyField, setStudyField] = useState(localStorage.getItem('studyField') || '');
  const [careerInterest, setCareerInterest] = useState(localStorage.getItem('careerInterest') || '');
  const [mentorshipGoal, setMentorshipGoal] = useState(localStorage.getItem('mentorshipGoal') || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    
    // Save to local memory
    localStorage.setItem('studyField', studyField);
    localStorage.setItem('careerInterest', careerInterest);
    localStorage.setItem('mentorshipGoal', mentorshipGoal);

    try {
      await fetch('http://localhost:5000/api/auth/save-questionnaire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: studentName, careerInterest })
      });
      alert('Profile updated successfully!');
    } catch (err) {
      alert('Error saving profile.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] font-sans text-neutral-900 pb-16">
      <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-sm">C.</div>
            <span className="font-bold text-xl tracking-tight hidden sm:block">Student Hub</span>
          </div>
          <button onClick={handleLogout} className="px-6 py-2.5 bg-neutral-100 text-neutral-900 text-sm font-bold rounded-full hover:bg-neutral-200 transition-colors">Sign Out</button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 mt-10 space-y-8">
        
        {/* The Welcome Banner & Booking Button */}
        <div className="bg-black text-white p-8 md:p-12 rounded-[2.5rem] shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-4xl font-black tracking-tight mb-2">Welcome, {studentName}.</h1>
            <p className="text-neutral-400 font-medium text-lg">Ready to accelerate your career?</p>
          </div>
          <button 
            onClick={() => navigate('/directory')}
            className="px-8 py-5 bg-white text-black text-lg font-bold rounded-2xl hover:bg-neutral-200 transition-transform shadow-lg"
          >
            Find a Consultant Directory ➔
          </button>
        </div>

        {/* Profile Personalization Form */}
        <div className="bg-white p-8 md:p-10 rounded-[2.5rem] border border-neutral-200 shadow-sm max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight mb-6">Personalize Your Profile</h2>
          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-neutral-600 ml-1">Field of Study</label>
              <select 
                value={studyField} 
                onChange={(e) => setStudyField(e.target.value)} 
                className="w-full px-5 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black font-medium text-lg"
              >
                <option value="" disabled>Select your primary field...</option>
                <option value="Computer Science & IT">Computer Science & IT</option>
                <option value="Business & Commerce">Business & Commerce</option>
                <option value="Science & Pre-Med">Science & Pre-Med</option>
                <option value="Arts & Humanities">Arts & Humanities</option>
                <option value="General Studies">General Studies</option>
              </select>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-sm font-bold text-neutral-600 ml-1">Target Industry</label>
              <select value={careerInterest} onChange={(e) => setCareerInterest(e.target.value)} className="w-full px-5 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black font-medium text-lg">
                <option value="Software Engineering">Software Engineering</option>
                <option value="Data Science">Data Science</option>
                <option value="Law">Law</option>
                <option value="Accounting and Finance">Accounting and Finance</option>
                <option value="Medicine">Medicine</option>
                <option value="General">General</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-bold text-neutral-600 ml-1">Primary Mentorship Goal</label>
              <select value={mentorshipGoal} onChange={(e) => setMentorshipGoal(e.target.value)} className="w-full px-5 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-2 focus:ring-black font-medium text-lg">
                <option value="Resume & Portfolio Review">Resume & Portfolio Review</option>
                <option value="Interview Preparation">Interview Preparation</option>
                <option value="Career Transition Advice">Career Transition Advice</option>
                <option value="General Industry Guidance">General Industry Guidance</option>
              </select>
            </div>

            <button type="submit" disabled={isSaving} className="px-8 py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-md">
              {isSaving ? 'Saving...' : 'Update Profile'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

export default StudentDashboard;