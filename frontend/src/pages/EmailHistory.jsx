import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Mail, Copy, Check, FileText, Plus } from 'lucide-react';
import { Button } from '../components/ui/button';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export default function EmailHistory() {
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/emails/history`, {
        withCredentials: true
      });
      setEmails(response.data);
      if (response.data.length > 0) {
        setSelectedEmail(response.data[0]);
      }
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (!selectedEmail) return;
    const text = `Subject: ${selectedEmail.subject}\n\n${selectedEmail.body}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTypeLabel = (type) => {
    const labels = {
      cold_email: 'Cold Email',
      follow_up: 'Follow-up',
      introduction: 'Introduction',
      sales_pitch: 'Sales Pitch'
    };
    return labels[type] || type;
  };

  return (
    <div className="min-h-screen bg-[#F4F5F6]" data-testid="email-history-page">
      {/* Navigation */}
      <nav className="bg-white border-b border-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link 
            to="/dashboard" 
            className="flex items-center gap-2 text-[#555555] hover:text-black transition-colors"
            data-testid="back-to-dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
            Dashboard
          </Link>
          <Link to="/generate">
            <Button className="bg-black hover:bg-gray-800 text-white rounded-sm text-sm" data-testid="new-email-btn">
              <Plus className="w-4 h-4 mr-2" />
              New Email
            </Button>
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="font-outfit text-2xl sm:text-3xl tracking-tight font-medium text-black mb-2">
            Email History
          </h1>
          <p className="text-[#555555]">
            View and reuse your previously generated emails
          </p>
        </div>

        {loading ? (
          <div className="bg-white border border-[#E5E5E5] rounded-sm p-12 text-center">
            <div className="spinner mx-auto mb-4" />
            <p className="text-[#555555]">Loading history...</p>
          </div>
        ) : emails.length === 0 ? (
          <div className="bg-white border border-[#E5E5E5] rounded-sm p-12 text-center animate-fade-in">
            <div className="w-16 h-16 bg-[#F4F5F6] rounded-sm flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-[#555555]" />
            </div>
            <h3 className="font-outfit text-lg font-medium text-black mb-2">No emails yet</h3>
            <p className="text-[#555555] mb-4">Generate your first AI-powered email</p>
            <Link to="/generate">
              <Button className="bg-black hover:bg-gray-800 text-white rounded-sm" data-testid="generate-first-btn">
                Generate Email
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Email List */}
            <div className="lg:col-span-1 bg-white border border-[#E5E5E5] rounded-sm overflow-hidden animate-fade-in">
              <div className="p-4 border-b border-[#E5E5E5]">
                <p className="text-sm text-[#555555]">{emails.length} emails</p>
              </div>
              <div className="max-h-[600px] overflow-y-auto divide-y divide-[#E5E5E5]">
                {emails.map((email) => (
                  <button
                    key={email.id}
                    onClick={() => setSelectedEmail(email)}
                    className={`w-full text-left p-4 hover:bg-[#F4F5F6] transition-colors ${
                      selectedEmail?.id === email.id ? 'bg-[#F4F5F6] border-l-2 border-[#0033FF]' : ''
                    }`}
                    data-testid={`email-item-${email.id}`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <span className="text-xs font-medium px-2 py-0.5 bg-[#F4F5F6] rounded-sm text-[#555555]">
                        {getTypeLabel(email.email_type)}
                      </span>
                      <span className="text-xs text-[#555555]">{formatDate(email.created_at)}</span>
                    </div>
                    <p className="font-medium text-black text-sm truncate mt-2">{email.subject}</p>
                    <p className="text-xs text-[#555555] truncate mt-1">{email.body?.substring(0, 60)}...</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Email Detail */}
            <div className="lg:col-span-2 bg-white border border-[#E5E5E5] rounded-sm animate-fade-in stagger-1">
              {selectedEmail ? (
                <>
                  <div className="p-4 border-b border-[#E5E5E5] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-[#555555]" />
                      <span className="text-sm text-[#555555]">{formatDate(selectedEmail.created_at)}</span>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyToClipboard}
                      className="rounded-sm border-[#E5E5E5]"
                      data-testid="copy-email-btn"
                    >
                      {copied ? (
                        <><Check className="w-4 h-4 mr-1 text-green-600" /> Copied</>
                      ) : (
                        <><Copy className="w-4 h-4 mr-1" /> Copy</>
                      )}
                    </Button>
                  </div>
                  <div className="p-6">
                    <div className="mb-6">
                      <p className="text-xs text-[#555555] uppercase tracking-wide mb-1">Subject</p>
                      <p className="font-outfit text-xl font-medium text-black" data-testid="selected-subject">
                        {selectedEmail.subject}
                      </p>
                    </div>
                    <div className="border-t border-[#E5E5E5] pt-6">
                      <p className="text-xs text-[#555555] uppercase tracking-wide mb-3">Body</p>
                      <div className="whitespace-pre-wrap text-black leading-relaxed" data-testid="selected-body">
                        {selectedEmail.body}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="h-64 flex items-center justify-center">
                  <p className="text-[#555555]">Select an email to view</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
