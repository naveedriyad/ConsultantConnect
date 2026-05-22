import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminDashboard from './AdminDashboard'; 
import ConsultantDashboard from './ConsultantDashboard'; 
import StudentDashboard from './StudentDashboard'; // <-- NEW IMPORT

function Dashboard() {
  const navigate = useNavigate();
  const [role, setRole] = useState(null);

  useEffect(() => {
    const userRole = localStorage.getItem('role');
    if (!userRole) navigate('/');
    else setRole(userRole);
  }, [navigate]);

  if (!role) return <div className="min-h-screen flex items-center justify-center font-bold text-xl">Loading workspace...</div>;

  // The Updated Traffic Controller
  if (role === 'Admin') return <AdminDashboard />;
  if (role === 'Consultant') return <ConsultantDashboard />;
  if (role === 'Student') return <StudentDashboard />; // <-- Now sends them to their Hub!
  
  return null;
}

export default Dashboard;