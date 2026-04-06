import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { ArrowLeft, Check, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';

const API_URL = process.env.REACT_APP_BACKEND_URL;

export default function Pricing() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingPlan, setProcessingPlan] = useState(null);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/subscriptions/plans`);
      setPlans(response.data);
    } catch (error) {
      console.error('Failed to fetch plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubscribe = async (planId) => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (planId === 'free') {
      return; // Already free
    }

    setProcessingPlan(planId);

    try {
      const orderResponse = await axios.post(`${API_URL}/api/subscriptions/create-order`, 
        { plan_id: planId },
        { withCredentials: true }
      );

      const orderData = orderResponse.data;

      // Handle mock order (Razorpay not configured)
      if (orderData.mock) {
        // For demo, simulate successful payment
        await axios.post(`${API_URL}/api/subscriptions/verify-payment`,
          { plan_id: planId, mock: true },
          { withCredentials: true }
        );
        await refreshUser();
        alert('Demo upgrade successful! In production, this would process through Razorpay.');
        navigate('/dashboard');
        return;
      }

      // Load Razorpay script if not already loaded
      if (!window.Razorpay) {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        document.body.appendChild(script);
        await new Promise((resolve) => script.onload = resolve);
      }

      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Zyntra Tools',
        description: `${planId.charAt(0).toUpperCase() + planId.slice(1)} Plan Subscription`,
        order_id: orderData.order_id,
        handler: async (response) => {
          try {
            await axios.post(`${API_URL}/api/subscriptions/verify-payment`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              plan_id: planId
            }, { withCredentials: true });
            await refreshUser();
            navigate('/dashboard');
          } catch (error) {
            console.error('Payment verification failed:', error);
            alert('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: user.name,
          email: user.email
        },
        theme: {
          color: '#0033FF'
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error('Subscription error:', error);
      alert('Failed to process subscription. Please try again.');
    } finally {
      setProcessingPlan(null);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(price / 100);
  };

  return (
    <div className="min-h-screen bg-white" data-testid="pricing-page">
      {/* Navigation */}
      <nav className="bg-white border-b border-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link 
            to={user ? "/dashboard" : "/"} 
            className="flex items-center gap-2 text-[#555555] hover:text-black transition-colors"
            data-testid="back-link"
          >
            <ArrowLeft className="w-4 h-4" />
            {user ? 'Dashboard' : 'Home'}
          </Link>
          {!user && (
            <Link to="/login" className="text-sm font-medium text-black hover:underline">
              Sign in
            </Link>
          )}
        </div>
      </nav>

      {/* Pricing Section */}
      <main className="max-w-5xl mx-auto px-6 py-16">
        <div className="text-center mb-12 animate-fade-in">
          <p className="text-xs tracking-[0.2em] uppercase text-[#555555] font-semibold mb-4">
            Pricing
          </p>
          <h1 className="font-outfit text-3xl sm:text-4xl lg:text-5xl tracking-tighter font-medium text-black mb-4">
            Simple, transparent pricing
          </h1>
          <p className="text-[#555555] max-w-lg mx-auto">
            Choose the plan that works for you. Upgrade or downgrade anytime.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="spinner mx-auto mb-4" />
            <p className="text-[#555555]">Loading plans...</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {plans.map((plan, index) => {
              const isCurrentPlan = user?.subscription_plan === plan.plan_id;
              const isPro = plan.plan_id === 'pro';
              
              return (
                <div 
                  key={plan.plan_id}
                  className={`bg-white border ${isPro ? 'border-[#0033FF] ring-1 ring-[#0033FF]' : 'border-[#E5E5E5]'} p-8 rounded-sm relative animate-fade-in`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                  data-testid={`plan-${plan.plan_id}`}
                >
                  {isPro && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#0033FF] text-white text-xs font-medium px-3 py-1 rounded-sm">
                      Most Popular
                    </div>
                  )}
                  
                  <h3 className="font-outfit text-xl font-medium text-black mb-2">{plan.name}</h3>
                  
                  <div className="mb-6">
                    <span className="font-outfit text-4xl font-medium text-black">
                      {plan.price === 0 ? '₹0' : formatPrice(plan.price)}
                    </span>
                    <span className="text-[#555555]">/{plan.price === 0 ? 'forever' : 'month'}</span>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <Check className="w-4 h-4 text-[#0033FF] flex-shrink-0" />
                        <span className="text-black">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    onClick={() => handleSubscribe(plan.plan_id)}
                    disabled={isCurrentPlan || processingPlan === plan.plan_id}
                    className={`w-full h-11 rounded-sm font-medium ${
                      isPro 
                        ? 'bg-[#0033FF] hover:bg-[#0022AA] text-white' 
                        : isCurrentPlan 
                          ? 'bg-[#F4F5F6] text-[#555555] cursor-not-allowed'
                          : 'bg-black hover:bg-gray-800 text-white'
                    }`}
                    data-testid={`subscribe-${plan.plan_id}-btn`}
                  >
                    {processingPlan === plan.plan_id ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Processing...
                      </span>
                    ) : isCurrentPlan ? (
                      'Current Plan'
                    ) : plan.price === 0 ? (
                      'Get Started'
                    ) : (
                      'Subscribe'
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        )}

        {/* FAQ or Additional Info */}
        <div className="mt-16 text-center animate-fade-in stagger-3">
          <p className="text-[#555555]">
            Need help choosing? <a href="mailto:support@zyntra.tools" className="text-[#0033FF] hover:underline">Contact us</a>
          </p>
        </div>
      </main>
    </div>
  );
}
