import Login from './Login';

function Auth() {
  // Since Login.jsx now handles the beautiful UI, the forms, 
  // and the toggle logic perfectly, we just pass the baton directly to it!
  return <Login />;
}

export default Auth;