import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Shield, Mail, Sparkles, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-xl border-b border-white/40" data-testid="landing-nav">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
            <div className="w-8 h-8 bg-black rounded-sm flex items-center justify-center">
              <span className="text-white font-outfit font-bold text-sm">Z</span>
            </div>
            <span className="font-outfit font-semibold text-xl tracking-tight">Zyntra</span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-[#555555] hover:text-black transition-colors font-ibm text-sm">Features</a>
            <a href="#pricing" className="text-[#555555] hover:text-black transition-colors font-ibm text-sm">Pricing</a>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <Link to="/dashboard" className="btn-primary text-sm" data-testid="dashboard-btn">
                Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="text-[#555555] hover:text-black transition-colors font-ibm text-sm" data-testid="login-link">
                  Sign in
                </Link>
                <Link to="/signup" className="btn-primary text-sm" data-testid="signup-btn">
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6" data-testid="hero-section">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="animate-fade-in">
              <p className="text-xs tracking-[0.2em] uppercase text-[#555555] font-semibold mb-6">
                AI-Powered Email Generation
              </p>
              <h1 className="font-outfit text-4xl sm:text-5xl lg:text-6xl tracking-tighter font-light text-black mb-6 leading-[1.1]">
                Write emails that <span className="font-medium">convert</span>, in seconds.
              </h1>
              <p className="text-base leading-relaxed text-[#555555] mb-8 max-w-lg">
                Zyntra Tools uses advanced AI to generate personalized cold emails, follow-ups, and sales pitches that get responses.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/signup" className="btn-blue flex items-center gap-2" data-testid="hero-cta">
                  Start Free <ArrowRight className="w-4 h-4" />
                </Link>
                <a href="#features" className="btn-outline">
                  Learn More
                </a>
              </div>
              <div className="mt-8 flex items-center gap-6">
                <div className="flex -space-x-2">
                  <img src="https://images.pexels.com/photos/6572210/pexels-photo-6572210.jpeg" alt="User" className="w-8 h-8 rounded-full border-2 border-white object-cover" />
                  <img src="https://images.pexels.com/photos/4183527/pexels-photo-4183527.jpeg" alt="User" className="w-8 h-8 rounded-full border-2 border-white object-cover" />
                </div>
                <p className="text-sm text-[#555555]">
                  <span className="font-medium text-black">1,000+</span> professionals trust Zyntra
                </p>
              </div>
            </div>
            <div className="relative animate-fade-in stagger-2">
              <div className="aspect-[4/3] rounded-sm overflow-hidden border border-[#E5E5E5]">
                <img 
                  src="https://images.pexels.com/photos/1029622/pexels-photo-1029622.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" 
                  alt="Zyntra Tools" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white border border-[#E5E5E5] p-4 rounded-sm shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#0033FF] rounded-sm flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="font-outfit font-medium text-sm">AI Generated</p>
                    <p className="text-xs text-[#555555]">In under 10 seconds</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 bg-[#F4F5F6]" data-testid="features-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 animate-fade-in">
            <p className="text-xs tracking-[0.2em] uppercase text-[#555555] font-semibold mb-4">
              Features
            </p>
            <h2 className="font-outfit text-2xl sm:text-3xl lg:text-4xl tracking-tight font-medium text-black">
              Everything you need to write better emails
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: <Zap className="w-5 h-5" />,
                title: "Lightning Fast",
                description: "Generate personalized emails in seconds with our AI-powered engine."
              },
              {
                icon: <Mail className="w-5 h-5" />,
                title: "Multiple Templates",
                description: "Cold emails, follow-ups, introductions, and sales pitches - all covered."
              },
              {
                icon: <Shield className="w-5 h-5" />,
                title: "Privacy First",
                description: "Your data stays private. We never share or sell your information."
              }
            ].map((feature, index) => (
              <div 
                key={index} 
                className="bg-white border border-gray-200 p-8 rounded-sm card-hover animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-10 h-10 bg-black rounded-sm flex items-center justify-center text-white mb-6">
                  {feature.icon}
                </div>
                <h3 className="font-outfit text-xl font-medium text-black mb-3">{feature.title}</h3>
                <p className="text-[#555555] leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 px-6" data-testid="how-it-works-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.2em] uppercase text-[#555555] font-semibold mb-4">
              How It Works
            </p>
            <h2 className="font-outfit text-2xl sm:text-3xl lg:text-4xl tracking-tight font-medium text-black">
              Three simple steps
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "01", title: "Enter Details", description: "Provide recipient info and context for your email." },
              { step: "02", title: "Choose Style", description: "Select tone, length, and email type." },
              { step: "03", title: "Generate", description: "Get your personalized email instantly." }
            ].map((item, index) => (
              <div key={index} className="text-center animate-fade-in" style={{ animationDelay: `${index * 0.15}s` }}>
                <div className="text-6xl font-outfit font-light text-[#E5E5E5] mb-4">{item.step}</div>
                <h3 className="font-outfit text-xl font-medium text-black mb-2">{item.title}</h3>
                <p className="text-[#555555]">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-6 bg-[#F4F5F6]" data-testid="pricing-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs tracking-[0.2em] uppercase text-[#555555] font-semibold mb-4">
              Pricing
            </p>
            <h2 className="font-outfit text-2xl sm:text-3xl lg:text-4xl tracking-tight font-medium text-black">
              Simple, transparent pricing
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: "Basic",
                price: "29",
                period: "month",
                features: ["60 emails/month", "All templates", "Email history", "Basic support"],
                popular: false
              },
              {
                name: "Premium",
                price: "59",
                period: "month",
                features: ["150 emails/month", "All templates", "Priority support", "Advanced analytics"],
                popular: true
              },
              {
                name: "Premium Pro",
                price: "79",
                period: "month",
                features: ["Unlimited emails", "All templates", "Priority support", "API access", "Team features"],
                popular: false
              }
            ].map((plan, index) => (
              <div 
                key={index}
                className={`bg-white border ${plan.popular ? 'border-[#0033FF] ring-1 ring-[#0033FF]' : 'border-gray-200'} p-8 rounded-sm relative`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#0033FF] text-white text-xs font-medium px-3 py-1 rounded-sm">
                    Most Popular
                  </div>
                )}
                <h3 className="font-outfit text-xl font-medium text-black mb-2">{plan.name}</h3>
                <div className="mb-6">
                  <span className="text-4xl font-outfit font-medium">${plan.price}</span>
                  <span className="text-[#555555]">/{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-[#0033FF]" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Link 
                  to="/signup" 
                  className={`block text-center w-full ${plan.popular ? 'btn-blue' : 'btn-outline'}`}
                  data-testid={`pricing-${plan.name.toLowerCase()}-btn`}
                >
                  Get Started
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6" data-testid="cta-section">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-outfit text-2xl sm:text-3xl lg:text-4xl tracking-tight font-medium text-black mb-6">
            Ready to transform your email outreach?
          </h2>
          <p className="text-[#555555] mb-8 max-w-lg mx-auto">
            Join thousands of professionals who save hours every week with AI-generated emails.
          </p>
          <Link to="/signup" className="btn-blue inline-flex items-center gap-2" data-testid="final-cta">
            Start Free Today <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-[#E5E5E5]" data-testid="footer">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-black rounded-sm flex items-center justify-center">
              <span className="text-white font-outfit font-bold text-xs">Z</span>
            </div>
            <span className="font-outfit font-semibold tracking-tight">Zyntra Tools</span>
          </div>
          <p className="text-sm text-[#555555]">
            © 2025 Zyntra Tools. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
