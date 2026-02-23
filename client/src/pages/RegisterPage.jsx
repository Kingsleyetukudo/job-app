import { useState } from 'react';
import { FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import TextField from '../components/common/TextField';
import { useAuthStore } from '../stores/authStore';

const RegisterPage = () => {
  const { register } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const setField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Full name is required.';
    if (!form.email.trim() || !form.email.includes('@')) nextErrors.email = 'Enter a valid email address.';
    if (!form.password.trim() || form.password.length < 6) nextErrors.password = 'Password must be at least 6 characters.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created');
      navigate('/dashboard', { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card panel">
        <div>
          <p className="eyebrow">Get started</p>
          <h1>Create your account</h1>
          <p className="muted">Set up your workspace for resume tailoring and job tracking.</p>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <TextField
            label="Full Name"
            value={form.name}
            onChange={(v) => {
              setField('name', v);
              if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
            }}
            error={errors.name}
          />
          <TextField
            label="Email Address"
            type="email"
            value={form.email}
            onChange={(v) => {
              setField('email', v);
              if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
            }}
            error={errors.email}
            inputProps={{ autoComplete: 'email' }}
          />
          <TextField
            label="Password"
            type="password"
            value={form.password}
            onChange={(v) => {
              setField('password', v);
              if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
            }}
            error={errors.password}
            helper="Minimum 6 characters."
            inputProps={{ autoComplete: 'new-password' }}
          />

          <button type="submit" disabled={loading} className="solid-btn">
            {loading ? 'Creating account...' : <>Create Account <FiArrowRight /></>}
          </button>
        </form>

        <p className="muted">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
