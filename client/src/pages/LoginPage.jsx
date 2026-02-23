import { useState } from 'react';
import { FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import TextField from '../components/common/TextField';
import { useAuthStore } from '../stores/authStore';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!email.trim() || !email.includes('@')) nextErrors.email = 'Enter a valid email address.';
    if (!password.trim()) nextErrors.password = 'Password is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setLoading(true);
    const redirectTo = location.state?.from || '/dashboard';

    try {
      await login(email, password);
      toast.success('Logged in successfully');
      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card panel">
        <div>
          <p className="eyebrow">Welcome back</p>
          <h1>Sign in to continue</h1>
          <p className="muted">Access your dashboard, tracker, and resume lab.</p>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <TextField
            label="Email Address"
            type="email"
            value={email}
            onChange={(v) => {
              setEmail(v);
              if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
            }}
            error={errors.email}
            helper="Use the email you registered with."
            inputProps={{ autoComplete: 'email' }}
          />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(v) => {
              setPassword(v);
              if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
            }}
            error={errors.password}
            helper="Minimum 6 characters."
            inputProps={{ autoComplete: 'current-password' }}
          />

          <button type="submit" disabled={loading} className="solid-btn">
            {loading ? (
              'Signing in...'
            ) : (
              <>
                Sign In
                <FiArrowRight />
              </>
            )}
          </button>
        </form>

        <p className="muted">
          Do not have an account? <Link to="/register">Create one</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
