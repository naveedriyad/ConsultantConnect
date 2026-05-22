import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Questionnaire() {
  const navigate = useNavigate();
  
  const name = localStorage.getItem('name') || 'Student';
  const firstName = name.split(' ')[0]; 

  // Multi-step state tailored for Students
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState({
    studyField: '',
    careerGoal: '',
    mentorshipGoal: ''
  });

  // The Student-Focused Options
  const studyFields = ["Computer Science/Data Science/Software Engineering", "Accounting, Business & Finance", "Law", "Design & Arts", "Medicine", "Other"];
  const careerGoals = ["Software Engineering", "Data Science", "Business Management", "Accounting and Finance", "UI/UX Design", "Law", "Biology studies", "General"];
  const mentorshipGoals = ["Resume & Portfolio creatiion and reviewing", "Mock Interviews", "Career Guidance", "General Mentorship"];

  const handleNext = () => setStep(step + 1);
  const handleBack = () => setStep(step - 1);

  const handleComplete = async (e) => {
    e.preventDefault();
    
    // Save student preferences to memory for the UI matching logic!
    localStorage.setItem('studyField', profile.studyField);
    localStorage.setItem('careerInterest', profile.careerGoal);
    localStorage.setItem('mentorshipGoal', profile.mentorshipGoal);
    
    // --- NEW: Save to Database to permanently stop the Questionnaire loop! ---
    try {
      await fetch('http://localhost:5000/api/auth/save-questionnaire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: localStorage.getItem('name'),
          careerInterest: profile.careerGoal
        })
      });
    } catch (err) {
      console.error(err);
    }
    
    // Send the student straight to their personalized Mentorship Brief
    navigate('/directory');
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] font-sans text-neutral-900 flex flex-col items-center justify-center p-6">
      
      <div className="w-full max-w-4xl bg-white p-8 md:p-12 rounded-[2.5rem] border border-neutral-200 shadow-sm relative overflow-hidden">
        
        {/* --- PROGRESS BAR --- */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-neutral-100">
          <div 
            className="h-full bg-black transition-all duration-500 ease-out"
            style={{ width: `${(step / 3) * 100}%` }}
          ></div>
        </div>

        {/* Header Section */}
        <div className="mb-10 text-center mt-4">
          <p className="text-sm font-bold text-neutral-400 tracking-widest uppercase mb-4">Step {step} of 3</p>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-4">
            {step === 1 && `Welcome, ${firstName}. Let's get started.`}
            {step === 2 && "What is your dream career path?"}
            {step === 3 && "How can our consultants help?"}
          </h1>
          <p className="text-lg text-neutral-500 font-medium max-w-xl mx-auto">
            {step === 1 && "What is your current or primary field of study at university?"}
            {step === 2 && "Select the primary industry or career path you are aiming to break into."}
            {step === 3 && "What is the main objective for your first few consultation sessions?"}
          </p>
        </div>

        {/* --- STEP 1: FIELD OF STUDY --- */}
        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-10 animate-in fade-in duration-500">
            {studyFields.map((field) => (
              <button key={field} onClick={() => setProfile({...profile, studyField: field})}
                className={`p-6 rounded-[1.5rem] border-2 text-left transition-all duration-200 ${
                  profile.studyField === field ? 'border-black bg-neutral-900 text-white shadow-lg scale-[1.02]' : 'border-neutral-100 bg-neutral-50 text-neutral-600 hover:border-neutral-300 hover:bg-white'
                }`}
              >
                <span className={`block font-bold text-lg ${profile.studyField === field ? 'text-white' : 'text-neutral-800'}`}>{field}</span>
              </button>
            ))}
          </div>
        )}

        {/* --- STEP 2: CAREER GOAL --- */}
        {step === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-10 animate-in fade-in duration-500">
            {careerGoals.map((goal) => (
              <button key={goal} onClick={() => setProfile({...profile, careerGoal: goal})}
                className={`p-6 rounded-[1.5rem] border-2 text-left transition-all duration-200 ${
                  profile.careerGoal === goal ? 'border-black bg-neutral-900 text-white shadow-lg scale-[1.02]' : 'border-neutral-100 bg-neutral-50 text-neutral-600 hover:border-neutral-300 hover:bg-white'
                }`}
              >
                <span className={`block font-bold text-lg ${profile.careerGoal === goal ? 'text-white' : 'text-neutral-800'}`}>{goal}</span>
              </button>
            ))}
          </div>
        )}

        {/* --- STEP 3: MENTORSHIP GOALS --- */}
        {step === 3 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10 animate-in fade-in duration-500">
            {mentorshipGoals.map((goal) => (
              <button key={goal} onClick={() => setProfile({...profile, mentorshipGoal: goal})}
                className={`p-6 rounded-[1.5rem] border-2 text-left transition-all duration-200 ${
                  profile.mentorshipGoal === goal ? 'border-black bg-neutral-900 text-white shadow-lg scale-[1.02]' : 'border-neutral-100 bg-neutral-50 text-neutral-600 hover:border-neutral-300 hover:bg-white'
                }`}
              >
                <span className={`block font-bold text-lg ${profile.mentorshipGoal === goal ? 'text-white' : 'text-neutral-800'}`}>{goal}</span>
              </button>
            ))}
          </div>
        )}

        {/* --- NAVIGATION ACTION BAR --- */}
        <div className="flex justify-between items-center pt-8 border-t border-neutral-100">
          <button 
            onClick={step === 1 ? () => navigate('/dashboard') : handleBack}
            className="px-6 py-3 text-neutral-500 font-bold hover:text-neutral-900 transition-colors"
          >
            {step === 1 ? 'Skip for now' : '← Back'}
          </button>
          
          {step < 3 ? (
            <button 
              onClick={handleNext}
              disabled={step === 1 ? !profile.studyField : !profile.careerGoal}
              className="px-8 py-4 bg-black text-white font-bold rounded-xl transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-800 hover:-translate-y-0.5 flex items-center gap-2"
            >
              Continue <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
            </button>
          ) : (
            <button 
              onClick={handleComplete}
              disabled={!profile.mentorshipGoal}
              className="px-8 py-4 bg-blue-600 text-white font-bold rounded-xl transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 hover:-translate-y-0.5 flex items-center gap-2"
            >
              Complete Profile <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
            </button>
          )}
        </div>

      </div>
    </div>
  );
}

export default Questionnaire;