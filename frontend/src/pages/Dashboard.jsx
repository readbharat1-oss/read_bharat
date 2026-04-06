import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { 
  Mail, CreditCard, FileText, LogOut, 
  User, Zap, Plus, History, ChevronRight,
  Sparkles
} from 'lucide-react';
import { Button } from '../components/ui/button';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/users/stats`, {
        withCredentials: true
      });
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getPlanBadgeStyle = (plan) => {
    switch (plan) {
      case 'pro':
        return 'bg-[#0033FF] text-white';
      case 'business':
        return 'bg-black text-white';
      default:
        return 'bg-[#F4F5F6] text-[#555555]';
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F5F6]" data-testid="dashboard-page">
      {/* Navigation */}
      <nav className="bg-white border-b border-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2" data-testid="dashboard-logo">
            <div className="w-8 h-8 bg-black rounded-sm flex items-center justify-center">
              <span className="text-white font-outfit font-bold text-sm">Z</span>
            </div>
            <span className="font-outfit font-semibold text-xl tracking-tight">Zyntra</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/pricing" className="text-[#555555] hover:text-black transition-colors text-sm font-medium">
              Upgrade
            </Link>
            <button 
              onClick={handleLogout}
              className="flex items-center gap-2 text-[#555555] hover:text-black transition-colors text-sm"
              data-testid="logout-btn"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="font-outfit text-2xl sm:text-3xl tracking-tight font-medium text-black mb-2">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="text-[#555555]">
            Manage your email generation and account settings
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white border border-[#E5E5E5] p-6 rounded-sm card-hover animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-[#F4F5F6] rounded-sm flex items-center justify-center">
                <Mail className="w-5 h-5 text-black" />
              </div>
              <span className={`text-xs font-medium px-2 py-1 rounded-sm ${getPlanBadgeStyle(user?.subscription_plan)}`}>
                {user?.subscription_plan?.toUpperCase() || 'FREE'}
              </span>
            </div>
            <p className="text-sm text-[#555555] mb-1">Emails Generated</p>
            <p className="font-outfit text-2xl font-medium text-black" data-testid="emails-count">
              {loading ? '—' : stats?.total_emails_generated || 0}
            </p>
          </div>

          <div className="bg-white border border-[#E5E5E5] p-6 rounded-sm card-hover animate-fade-in stagger-1">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-[#F4F5F6] rounded-sm flex items-center justify-center">
                <Zap className="w-5 h-5 text-black" />
              </div>
            </div>
            <p className="text-sm text-[#555555] mb-1">Credits Remaining</p>
            <p className="font-outfit text-2xl font-medium text-black" data-testid="credits-count">
              {loading ? '—' : (user?.subscription_plan === 'business' ? '∞' : stats?.credits_remaining || 0)}
            </p>
          </div>

          <div className="bg-white border border-[#E5E5E5] p-6 rounded-sm card-hover animate-fade-in stagger-2">
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-[#F4F5F6] rounded-sm flex items-center justify-center">
                <User className="w-5 h-5 text-black" />
              </div>
            </div>
            <p className="text-sm text-[#555555] mb-1">Account</p>
            <p className="font-outfit text-lg font-medium text-black truncate" data-testid="user-email">
              {user?.email}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Link 
            to="/generate" 
            className="bg-black text-white p-6 rounded-sm flex items-center justify-between group hover:bg-gray-800 transition-colors animate-fade-in stagger-1"
            data-testid="generate-email-card"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-white/10 rounded-sm flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-outfit text-lg font-medium mb-1">Generate New Email</h3>
                <p className="text-sm text-white/70">Create AI-powered emails in seconds</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>

          <Link 
            to="/history" 
            className="bg-white border border-[#E5E5E5] p-6 rounded-sm flex items-center justify-between group hover:border-black transition-colors animate-fade-in stagger-2"
            data-testid="history-card"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-[#F4F5F6] rounded-sm flex items-center justify-center">
                <History className="w-6 h-6 text-black" />
              </div>
              <div>
                <h3 className="font-outfit text-lg font-medium text-black mb-1">Email History</h3>
                <p className="text-sm text-[#555555]">View your generated emails</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-black group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Recent Emails */}
        <div className="bg-white border border-[#E5E5E5] rounded-sm animate-fade-in stagger-3">
          <div className="p-6 border-b border-[#E5E5E5] flex items-center justify-between">
            <h2 className="font-outfit text-lg font-medium text-black">Recent Emails</h2>
            <Link to="/history" className="text-sm text-[#0033FF] hover:underline">View all</Link>
          </div>
          <div className="divide-y divide-[#E5E5E5]">
            {loading ? (
              <div className="p-6 text-center text-[#555555]">Loading...</div>
            ) : stats?.recent_emails?.length > 0 ? (
              stats.recent_emails.map((email, index) => (
                <div key={email.id || index} className="p-4 hover:bg-[#F4F5F6] transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-black truncate">{email.subject}</p>
                      <p className="text-sm text-[#555555] truncate mt-1">{email.body?.substring(0, 100)}...</p>
                    </div>
                    <span className="text-xs text-[#555555] whitespace-nowrap">
                      {new Date(email.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-[#F4F5F6] rounded-sm flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-[#555555]" />
                </div>
                <p className="text-[#555555] mb-4">No emails generated yet</p>
                <Link to="/generate">
                  <Button className="bg-black hover:bg-gray-800 text-white rounded-sm" data-testid="first-email-btn">
                    <Plus className="w-4 h-4 mr-2" />
                    Generate your first email
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Upgrade CTA for Free Users */}
        {user?.subscription_plan === 'free' && (
          <div className="mt-8 bg-[#0033FF] text-white p-6 rounded-sm flex items-center justify-between animate-fade-in stagger-4">
            <div>
              <h3 className="font-outfit text-lg font-medium mb-1">Upgrade to Pro</h3>
              <p className="text-sm text-white/80">Get 100 emails/month and unlock all features</p>
            </div>
            <Link to="/pricing">
              <Button className="bg-white text-black hover:bg-gray-100 rounded-sm" data-testid="upgrade-btn">
                <CreditCard className="w-4 h-4 mr-2" />
                View Plans
              </Button>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
