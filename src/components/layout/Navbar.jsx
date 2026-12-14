import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Moon, Sun } from 'lucide-react';
import { toast } from 'react-toastify';
import { logoutUser } from '../../store/authSlice';
import { getFullName, getInitials } from '../../utils/formatters';

const getPageTitle = (pathname) => {
  if (pathname === '/dashboard') return 'Dashboard Overview';
  if (pathname === '/leads') return 'Leads Management';
  if (pathname === '/leads/new') return 'Add New Lead';
  if (/^\/leads\/[^/]+\/edit$/.test(pathname)) return 'Edit Lead';
  if (/^\/leads\/[^/]+$/.test(pathname)) return 'Lead Details';
  return 'Scalino CRM';
};

export default function Navbar({ onMenuToggle, isDark, onToggleTheme }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    toast.info('You have been signed out.');
    navigate('/login', { replace: true });
  };

  const fullName = user
    ? getFullName(user.firstName, user.lastName)
    : 'CRM User';
  const initials = user
    ? getInitials(user.firstName, user.lastName)
    : 'CR';

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuToggle}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-base font-semibold text-slate-900 dark:text-white sm:text-lg">
            {getPageTitle(location.pathname)}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Dark mode toggle */}
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Light mode' : 'Dark mode'}
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {/* User profile pill */}
        <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 px-2.5 py-1.5">
          {user?.image ? (
            <img
              src={user.image}
              alt={fullName}
              className="h-7 w-7 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
            />
          ) : (
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-800 text-xs font-semibold text-white">
              {initials}
            </div>
          )}
          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold leading-tight text-slate-900 dark:text-white">
              {fullName}
            </p>
            <p className="text-[11px] leading-tight text-slate-500 dark:text-slate-400">
              @{user?.username || 'admin'}
            </p>
          </div>
        </div>

        {/* Logout button */}
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:hover:border-rose-800 dark:hover:bg-rose-950/50 dark:hover:text-rose-300 transition-colors"
          title="Logout"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
