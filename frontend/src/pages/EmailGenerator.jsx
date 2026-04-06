import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { 
  ArrowLeft, Sparkles, Copy, Check, Mail,
  User, Building, FileText, Wand2
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const EMAIL_TYPES = [
  { value: 'cold_email', label: 'Cold Email' },
  { value: 'follow_up', label: 'Follow-up' },
  { value: 'introduction', label: 'Introduction' },
  { value: 'sales_pitch', label: 'Sales Pitch' }
];

const TONES = [
  { value: 'professional', label: 'Professional' },
  { value: 'casual', label: 'Casual' },
  { value: 'formal', label: 'Formal' },
  { value: 'friendly', label: 'Friendly' }
];

const LENGTHS = [
  { value: 'short', label: 'Short (2-3 sentences)' },
  { value: 'medium', label: 'Medium (4-6 sentences)' },
  { value: 'long', label: 'Long (7-10 sentences)' }
];

export default function EmailGenerator() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [generatedEmail, setGeneratedEmail] = useState(null);
  
  const [formData, setFormData] = useState({
    email_type: 'cold_email',
    recipient_name: '',
    recipient_company: '',
    context: '',
    tone: 'professional',
    length: 'medium'
  });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setGeneratedEmail(null);

    if (!formData.recipient_name.trim()) {
      setError('Please enter recipient name');
      return;
    }

    if (!formData.context.trim()) {
      setError('Please provide context for the email');
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/api/emails/generate`, formData, {
        withCredentials: true
      });
      setGeneratedEmail(response.data);
      refreshUser(); // Refresh to get updated credits
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (typeof detail === 'string') {
        setError(detail);
      } else {
        setError('Failed to generate email. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (!generatedEmail) return;
    const text = `Subject: ${generatedEmail.subject}\n\n${generatedEmail.body}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const creditsRemaining = user?.subscription_plan === 'business' ? '∞' : user?.email_credits || 0;

  return (
    <div className="min-h-screen bg-[#F4F5F6]" data-testid="email-generator-page">
      {/* Navigation */}
      <nav className="bg-white border-b border-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link 
              to="/dashboard" 
              className="flex items-center gap-2 text-[#555555] hover:text-black transition-colors"
              data-testid="back-to-dashboard"
            >
              <ArrowLeft className="w-4 h-4" />
              Dashboard
            </Link>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Sparkles className="w-4 h-4 text-[#0033FF]" />
            <span className="text-[#555555]">Credits:</span>
            <span className="font-medium text-black" data-testid="credits-display">{creditsRemaining}</span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="font-outfit text-2xl sm:text-3xl tracking-tight font-medium text-black mb-2">
            Generate Email
          </h1>
          <p className="text-[#555555]">
            Fill in the details and let AI craft the perfect email for you
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form */}
          <div className="bg-white border border-[#E5E5E5] rounded-sm p-6 animate-fade-in">
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-sm text-sm" data-testid="generate-error">
                  {error}
                </div>
              )}

              <div>
                <Label className="text-sm font-medium text-black">Email Type</Label>
                <Select value={formData.email_type} onValueChange={(v) => handleChange('email_type', v)}>
                  <SelectTrigger className="mt-1.5 h-11 rounded-sm border-[#E5E5E5]" data-testid="email-type-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EMAIL_TYPES.map(type => (
                      <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="recipient_name" className="text-sm font-medium text-black">
                  Recipient Name
                </Label>
                <div className="mt-1.5 relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555555]" />
                  <Input
                    id="recipient_name"
                    value={formData.recipient_name}
                    onChange={(e) => handleChange('recipient_name', e.target.value)}
                    className="pl-10 h-11 rounded-sm border-[#E5E5E5]"
                    placeholder="John Smith"
                    required
                    data-testid="recipient-name-input"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="recipient_company" className="text-sm font-medium text-black">
                  Company (Optional)
                </Label>
                <div className="mt-1.5 relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#555555]" />
                  <Input
                    id="recipient_company"
                    value={formData.recipient_company}
                    onChange={(e) => handleChange('recipient_company', e.target.value)}
                    className="pl-10 h-11 rounded-sm border-[#E5E5E5]"
                    placeholder="Acme Corp"
                    data-testid="recipient-company-input"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="context" className="text-sm font-medium text-black">
                  Context / Purpose
                </Label>
                <div className="mt-1.5 relative">
                  <FileText className="absolute left-3 top-3 w-4 h-4 text-[#555555]" />
                  <Textarea
                    id="context"
                    value={formData.context}
                    onChange={(e) => handleChange('context', e.target.value)}
                    className="pl-10 min-h-[100px] rounded-sm border-[#E5E5E5] resize-none"
                    placeholder="I want to reach out about a partnership opportunity for our SaaS product..."
                    required
                    data-testid="context-textarea"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-black">Tone</Label>
                  <Select value={formData.tone} onValueChange={(v) => handleChange('tone', v)}>
                    <SelectTrigger className="mt-1.5 h-11 rounded-sm border-[#E5E5E5]" data-testid="tone-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TONES.map(tone => (
                        <SelectItem key={tone.value} value={tone.value}>{tone.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-sm font-medium text-black">Length</Label>
                  <Select value={formData.length} onValueChange={(v) => handleChange('length', v)}>
                    <SelectTrigger className="mt-1.5 h-11 rounded-sm border-[#E5E5E5]" data-testid="length-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {LENGTHS.map(len => (
                        <SelectItem key={len.value} value={len.value}>{len.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading || (user?.subscription_plan === 'free' && user?.email_credits <= 0)}
                className="w-full h-11 bg-black hover:bg-gray-800 text-white rounded-sm font-medium"
                data-testid="generate-btn"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <div className="spinner" />
                    Generating...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Wand2 className="w-4 h-4" />
                    Generate Email
                  </span>
                )}
              </Button>

              {user?.subscription_plan === 'free' && user?.email_credits <= 0 && (
                <p className="text-sm text-center text-red-600">
                  No credits remaining. <Link to="/pricing" className="underline">Upgrade your plan</Link>
                </p>
              )}
            </form>
          </div>

          {/* Result */}
          <div className="bg-white border border-[#E5E5E5] rounded-sm p-6 animate-fade-in stagger-1">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-outfit text-lg font-medium text-black">Generated Email</h2>
              {generatedEmail && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyToClipboard}
                  className="rounded-sm border-[#E5E5E5]"
                  data-testid="copy-btn"
                >
                  {copied ? (
                    <><Check className="w-4 h-4 mr-1 text-green-600" /> Copied</>
                  ) : (
                    <><Copy className="w-4 h-4 mr-1" /> Copy</>
                  )}
                </Button>
              )}
            </div>

            {generatedEmail ? (
              <div className="space-y-4" data-testid="generated-email">
                <div>
                  <p className="text-xs text-[#555555] uppercase tracking-wide mb-1">Subject</p>
                  <p className="font-medium text-black" data-testid="email-subject">{generatedEmail.subject}</p>
                </div>
                <div className="border-t border-[#E5E5E5] pt-4">
                  <p className="text-xs text-[#555555] uppercase tracking-wide mb-2">Body</p>
                  <div className="whitespace-pre-wrap text-black leading-relaxed" data-testid="email-body">
                    {generatedEmail.body}
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-[#F4F5F6] rounded-sm flex items-center justify-center mx-auto mb-4">
                    <Mail className="w-8 h-8 text-[#555555]" />
                  </div>
                  <p className="text-[#555555]">
                    {loading ? 'AI is crafting your email...' : 'Your generated email will appear here'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
