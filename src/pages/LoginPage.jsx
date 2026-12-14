import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { clearAuthError, loginUser, registerUser } from '../store/authSlice';
import { validateLoginForm, validateRegisterForm } from '../utils/validators';

const CURRENT_YEAR = new Date().getFullYear();

export default function LoginPage({ initialMode = 'login' }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, loading, error } = useSelector(
    (state) => state.auth
  );

  const [mode, setMode] = useState(initialMode);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    identifier: '',
    password: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setFormErrors({});
    dispatch(clearAuthError());
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (error) {
      dispatch(clearAuthError());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (mode === 'register') {
      const validationErrors = validateRegisterForm(formData);
      setFormErrors(validationErrors);
      if (Object.keys(validationErrors).length > 0) {
        toast.error('Please fix the registration form errors.');
        return;
      }

      const resultAction = await dispatch(
        registerUser({
          firstName: formData.firstName,
          lastName: formData.lastName,
          username: formData.username,
          email: formData.email,
          password: formData.password,
        })
      );

      if (registerUser.fulfilled.match(resultAction)) {
        const user = resultAction.payload.user;
        toast.success(`Account created! Welcome, ${user.firstName}!`);
        navigate('/dashboard', { replace: true });
      } else {
        toast.error(resultAction.payload || 'Registration failed.');
      }
      return;
    }

    const validationErrors = validateLoginForm(formData);
    setFormErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      toast.error('Please enter valid login credentials.');
      return;
    }

    const resultAction = await dispatch(
      loginUser({
        identifier: formData.identifier,
        password: formData.password,
      })
    );

    if (loginUser.fulfilled.match(resultAction)) {
      toast.success('Login successful.');
      navigate(redirectTo, { replace: true });
    } else {
      toast.error(resultAction.payload || 'Login failed.');
    }
  };

  const isRegister = mode === 'register';

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Left Brand Panel (Desktop) */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-gradient-to-br from-navy-950 via-navy-900 to-blue-900 p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 shadow-lg">
            <Briefcase className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight">Scalino CRM</span>
            <p className="text-xs text-blue-200">Lead Management Platform</p>
          </div>
        </div>

        <div className="max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-blue-200">
            <Sparkles className="h-3.5 w-3.5" />
            Modern Sales &amp; Pipeline Workspace
          </div>
          <h2 className="text-4xl font-bold leading-tight tracking-tight">
            Turn every prospect into a lasting customer relationship.
          </h2>
          <p className="text-sm leading-relaxed text-blue-100/80">
            Track leads across stages, schedule timely follow-ups, filter by
            acquisition source, and export actionable pipeline reports in seconds.
          </p>

          <ul className="space-y-3 pt-2 text-sm text-blue-100">
            {[
              'Real-time MongoDB pipeline KPIs & conversion insights',
              'Inline status updates & follow-up reminders',
              'JWT-secured REST API with Express & Mongoose',
            ].map((point) => (
              <li key={point} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-400" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-blue-200/70">
          Scalino CRM &copy; {CURRENT_YEAR} — Built with React, Redux Toolkit &amp; MongoDB
        </p>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          {/* Mobile Brand Header */}
          <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-800 text-white">
              <Briefcase className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold text-slate-900 dark:text-white">
              Scalino CRM
            </span>
          </div>

          <div className="crm-card p-7 sm:p-8 shadow-lg">
            {/* Mode Switcher */}
            <div className="mb-6 grid grid-cols-2 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => handleModeSwitch('login')}
                className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                  !isRegister
                    ? 'bg-white text-navy-900 shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('register')}
                className={`rounded-md py-2 text-xs font-semibold transition-colors ${
                  isRegister
                    ? 'bg-white text-navy-900 shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-6">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                {isRegister ? 'Create your CRM account' : 'Sign in to your account'}
              </h1>
              <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                {isRegister
                  ? 'Register to start managing your leads and pipeline.'
                  : 'Enter your credentials to access the Lead Management dashboard.'}
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {isRegister ? (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="firstName"
                        className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                      >
                        First Name
                      </label>
                      <input
                        id="firstName"
                        name="firstName"
                        type="text"
                        value={formData.firstName}
                        onChange={handleChange}
                        placeholder="Emily"
                        className={`crm-input ${
                          formErrors.firstName
                            ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                            : ''
                        }`}
                      />
                      {formErrors.firstName && (
                        <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                          {formErrors.firstName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="lastName"
                        className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                      >
                        Last Name
                      </label>
                      <input
                        id="lastName"
                        name="lastName"
                        type="text"
                        value={formData.lastName}
                        onChange={handleChange}
                        placeholder="Johnson"
                        className={`crm-input ${
                          formErrors.lastName
                            ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                            : ''
                        }`}
                      />
                      {formErrors.lastName && (
                        <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                          {formErrors.lastName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="username"
                      className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      Username <span className="text-xs text-slate-400">(optional)</span>
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="username"
                        name="username"
                        type="text"
                        autoComplete="username"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder="emilys"
                        className="crm-input pl-10"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="emily@scalinocrm.com"
                        className={`crm-input pl-10 ${
                          formErrors.email
                            ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                            : ''
                        }`}
                      />
                    </div>
                    {formErrors.email && (
                      <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                        {formErrors.email}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div>
                  <label
                    htmlFor="identifier"
                    className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Email or Username
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="identifier"
                      name="identifier"
                      type="text"
                      autoComplete="username"
                      value={formData.identifier}
                      onChange={handleChange}
                      placeholder="Enter email or username"
                      className={`crm-input pl-10 ${
                        formErrors.identifier
                          ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                          : ''
                      }`}
                    />
                  </div>
                  {formErrors.identifier && (
                    <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {formErrors.identifier}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter password (min. 6 characters)"
                    className={`crm-input pl-10 pr-10 ${
                      formErrors.password
                        ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                        : ''
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {formErrors.password && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {formErrors.password}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="crm-btn-primary mt-2 w-full py-2.5"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {isRegister ? 'Creating account...' : 'Signing in...'}
                  </>
                ) : isRegister ? (
                  'Create Account'
                ) : (
                  'Sign In'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
