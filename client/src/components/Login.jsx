import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const url = isLogin ? 'http://localhost:5000/api/auth/login' : 'http://localhost:5000/api/auth/register';
    
    // Note: All self-registered users are students by default
    const payload = isLogin 
        ? { email, password } 
        : { name, email, password, role: 'Student' };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      const data = await response.json();
      
      if (response.ok) {
        if (isLogin) {
            // PATH 1: SUCCESSFUL LOGIN
            
            // --- THE PHANTOM SESSION KILLER ---
            // Wipes any old Admin or Consultant data from the browser!
            localStorage.clear(); 
            
            // Save fresh, correct user data to memory
            localStorage.setItem('token', data.token);
            localStorage.setItem('role', data.user.role);
            localStorage.setItem('name', data.user.name);
            
            // Safely extract their career interest
            const userInterest = data.user.specialty || data.user.careerInterest || '';
            localStorage.setItem('careerInterest', userInterest);
            
            // The Bulletproof Traffic Light
            const userRole = data.user.role ? data.user.role.toLowerCase() : '';
            if (userRole === 'student' && !userInterest) {
                navigate('/questionnaire');
            } else {
                navigate('/dashboard');
            }
        } else {
            // PATH 2: SUCCESSFUL REGISTRATION
            alert('Account created successfully! 🎉 Please log in to continue.');
            setIsLogin(true); // Flips the UI back to the Login view
            setPassword(''); // Clears the password box for security
        }
      } else {
        alert(data.msg || 'Authentication failed');
      }
    } catch (err) {
      console.error(err);
      alert('Server error. Is your backend running?');
    } finally {
      setIsLoading(false);
    }
  };

  // The Developer Tool - Now styled sleek and subtle
  const handleGenerateAdmin = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/setup-admin', {
        method: 'POST'
      });
      const data = await response.json();
      alert(`🛠️ Dev Action: ${data.msg}`);
    } catch (err) {
      console.error(err);
      alert('Server Error creating admin.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] font-sans text-neutral-900 flex flex-col justify-center items-center p-6">
      
      {/* --- FLOATING HEADER --- */}
      <div className="absolute top-8 left-8 flex items-center gap-3">
        <div className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center font-bold text-lg shadow-sm">
          C.
        </div>
        <span className="font-bold text-xl tracking-tight hidden sm:block">ConnectHub</span>
      </div>

      {/* --- AUTH BENTO CARD --- */}
      <div className="w-full max-w-[420px] bg-white p-8 md:p-10 rounded-[2rem] border border-neutral-200 shadow-sm animate-in fade-in duration-500">
        
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-black tracking-tight mb-2">
            {isLogin ? 'Welcome back.' : 'Create an account.'}
          </h1>
          <p className="text-neutral-500 font-medium">
            {isLogin ? 'Enter your details to access your workspace.' : 'Join the elite network of developers and consultants.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {!isLogin && (
            <div className="space-y-1.5 animate-in fade-in slide-in-from-top-2 duration-300">
              <label className="text-sm font-bold text-neutral-600 ml-1">Full Name</label>
              <input 
                type="text" 
                required 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-black focus:outline-none transition-all placeholder:text-neutral-400 font-medium"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-neutral-600 ml-1">Email Address</label>
            <input 
              type="email" 
              required 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-black focus:outline-none transition-all placeholder:text-neutral-400 font-medium"
              placeholder="you@example.com"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-bold text-neutral-600 ml-1">Password</label>
            <input 
              type="password" 
              required 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-black focus:outline-none transition-all placeholder:text-neutral-400 font-medium"
              placeholder="••••••••"
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full mt-6 px-6 py-4 bg-black text-white font-bold rounded-xl hover:bg-neutral-800 transition-transform hover:-translate-y-0.5 shadow-md disabled:opacity-70 disabled:hover:translate-y-0"
          >
            {isLoading ? 'Authenticating...' : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="mt-8 text-center pt-6 border-t border-neutral-100">
          <p className="text-neutral-500 text-sm font-medium">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button 
              onClick={() => setIsLogin(!isLogin)} 
              className="text-black font-bold hover:underline transition-colors"
            >
              {isLogin ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </div>

      </div>

      {/* --- DEVELOPER TOOLS FOOTER --- */}
      <div className="mt-12 w-full max-w-[420px] text-center">
        <button 
          onClick={handleGenerateAdmin}
          className="text-xs font-bold text-neutral-400 hover:text-neutral-800 transition-colors uppercase tracking-wider flex items-center justify-center gap-2 mx-auto"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
          Initialize Master Admin
        </button>
      </div>

    </div>
  );
}

export default Login;