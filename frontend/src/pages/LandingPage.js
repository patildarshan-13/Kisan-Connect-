import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Leaf, Sprout, FlaskConical, Store, MessageCircle, BarChart3, ArrowRight, Star, ChevronRight, Zap, Shield, Users, Bug } from 'lucide-react';

const features = [
  { icon: Sprout, title: 'Smart Crop Guidance', desc: 'AI-powered crop recommendations based on your soil, climate, and region for maximum yield.', color: 'bg-emerald-50 text-emerald-600' },
  { icon: FlaskConical, title: 'Fertilizer Intelligence', desc: 'Get precise fertilizer suggestions with dosage and timing based on soil nutrient analysis.', color: 'bg-amber-50 text-amber-600' },
  { icon: Bug, title: 'Disease Detection', desc: 'Upload a photo of your crop leaf — AI instantly diagnoses diseases and suggests treatments.', color: 'bg-rose-50 text-rose-600' },
  { icon: Store, title: 'Farmer Marketplace', desc: 'Sell your produce directly to buyers. No middlemen, better prices, secure payments.', color: 'bg-blue-50 text-blue-600' },
  { icon: MessageCircle, title: 'AI Farm Assistant', desc: 'Chat with our AI expert for instant advice on pests, weather, schemes, and best practices.', color: 'bg-violet-50 text-violet-600' },
  { icon: BarChart3, title: 'Farm Dashboard', desc: 'Live weather, interactive charts, and real-time activity tracking for your farm.', color: 'bg-teal-50 text-teal-600' },
];

const steps = [
  { num: '01', title: 'Create Account', desc: 'Sign up in seconds with your basic farm details.' },
  { num: '02', title: 'Input Farm Data', desc: 'Enter soil type, climate, and nutrient levels for personalized insights.' },
  { num: '03', title: 'Get AI Recommendations', desc: 'Receive crop and fertilizer suggestions backed by science and AI.' },
  { num: '04', title: 'Grow & Sell', desc: 'Apply insights, increase yield, and sell on our marketplace.' },
];

const testimonials = [
  { name: 'Rajesh Kumar', location: 'Punjab', text: 'KisanConnect helped me choose the right crops for my soil. My yield increased by 40% this season!', avatar: 'https://images.unsplash.com/photo-1760445412155-41a14ebaf20a?crop=entropy&cs=srgb&fm=jpg&q=85&w=100&h=100' },
  { name: 'Priya Sharma', location: 'Maharashtra', text: 'The fertilizer recommendations saved me money and improved my soil health. Truly a game-changer.', avatar: 'https://images.unsplash.com/photo-1764861232951-1cb12c9f7527?crop=entropy&cs=srgb&fm=jpg&q=85&w=100&h=100' },
  { name: 'Arjun Patel', location: 'Gujarat', text: 'Selling directly on the marketplace means better prices. No more depending on middlemen!', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop' },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background" data-testid="landing-page">
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden pt-16" data-testid="hero-section">
        <div className="absolute inset-0 z-0">
          <img src="https://images.pexels.com/photos/31707748/pexels-photo-31707748.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" alt="Farm" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#081C15]/90 via-[#081C15]/70 to-transparent" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 lg:px-24 py-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-8 animate-fade-in-up">
              <Zap className="w-4 h-4 text-secondary" />
              <span className="text-sm font-medium text-white/90 tracking-wide uppercase" style={{ letterSpacing: '0.2em' }}>AI-Powered Farming</span>
            </div>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.1] animate-fade-in-up animate-delay-100">
              Grow Smarter.<br />
              <span className="text-secondary">Harvest More.</span>
            </h1>
            <p className="mt-6 text-lg text-white/80 font-medium leading-relaxed max-w-lg animate-fade-in-up animate-delay-200">
              KisanConnect combines AI intelligence with farming expertise to help you make better decisions — from soil to shelf.
            </p>
            <div className="mt-10 flex flex-wrap gap-4 animate-fade-in-up animate-delay-300">
              <Link to={user ? "/dashboard" : "/register"} data-testid="hero-cta-primary"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-secondary text-white font-semibold text-base hover:bg-[#c96a51] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
                {user ? 'Go to Dashboard' : 'Start Free'} <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to={user ? "/chat" : "/login"} data-testid="hero-cta-secondary"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-white font-semibold text-base hover:bg-white/20 transition-all duration-200">
                <MessageCircle className="w-5 h-5" /> Try AI Assistant
              </Link>
            </div>
            <div className="mt-12 flex items-center gap-8 animate-fade-in-up animate-delay-400">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-secondary" />
                <span className="text-white/70 text-sm font-medium">10,000+ Farmers</span>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-secondary text-secondary" />)}
                <span className="text-white/70 text-sm font-medium ml-1">4.9/5 Rating</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 md:px-12 lg:px-24" data-testid="features-section">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-xl mb-16">
            <span className="text-sm font-semibold text-secondary tracking-[0.2em] uppercase">Features</span>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#1B2624] mt-3">
              Everything a modern farmer needs
            </h2>
            <p className="mt-4 text-[#5C6B68] text-base font-medium">
              From AI recommendations to direct marketplace sales — all in one platform.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} data-testid={`feature-card-${i}`}
                className="group p-8 rounded-2xl bg-white border border-border hover:-translate-y-1 hover:shadow-lg transition-all duration-300 cursor-default">
                <div className={`w-12 h-12 rounded-xl ${f.color} flex items-center justify-center mb-5`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="font-heading text-xl font-semibold text-[#1B2624] mb-2">{f.title}</h3>
                <p className="text-[#5C6B68] text-sm font-medium leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-6 md:px-12 lg:px-24 bg-white" data-testid="how-it-works-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-16">
            <span className="text-sm font-semibold text-secondary tracking-[0.2em] uppercase">How It Works</span>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#1B2624] mt-3">
              Four simple steps to smarter farming
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((s, i) => (
              <div key={i} data-testid={`step-${i}`} className="relative">
                <span className="font-heading text-6xl font-black text-primary/10">{s.num}</span>
                <h3 className="font-heading text-lg font-semibold text-[#1B2624] mt-2">{s.title}</h3>
                <p className="text-[#5C6B68] text-sm font-medium mt-2 leading-relaxed">{s.desc}</p>
                {i < 3 && <ChevronRight className="hidden lg:block absolute top-8 -right-4 w-6 h-6 text-primary/20" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 md:px-12 lg:px-24" data-testid="testimonials-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-xl mx-auto mb-16">
            <span className="text-sm font-semibold text-secondary tracking-[0.2em] uppercase">Testimonials</span>
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#1B2624] mt-3">
              Trusted by farmers across India
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <div key={i} data-testid={`testimonial-${i}`}
                className="p-8 rounded-2xl bg-white border border-border hover:-translate-y-1 hover:shadow-lg transition-all duration-300">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-warning text-warning" />)}
                </div>
                <p className="text-[#5C6B68] text-sm font-medium leading-relaxed mb-6">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full object-cover" />
                  <div>
                    <p className="font-heading font-semibold text-sm text-[#1B2624]">{t.name}</p>
                    <p className="text-xs text-[#5C6B68]">{t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 md:px-12 lg:px-24" data-testid="cta-section">
        <div className="max-w-4xl mx-auto text-center bg-primary rounded-3xl p-12 md:p-16 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-secondary rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/2" />
          </div>
          <div className="relative z-10">
            <h2 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
              Ready to transform your farm?
            </h2>
            <p className="mt-4 text-white/80 text-base font-medium max-w-lg mx-auto">
              Join thousands of farmers using AI to grow smarter. It's free to start.
            </p>
            <Link to={user ? "/dashboard" : "/register"} data-testid="cta-button"
              className="inline-flex items-center gap-2 mt-8 px-10 py-4 rounded-xl bg-secondary text-white font-semibold text-base hover:bg-[#c96a51] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
              {user ? 'Go to Dashboard' : 'Get Started Free'} <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#081C15] py-16 px-6 md:px-12 lg:px-24" data-testid="footer">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
                  <Leaf className="w-5 h-5 text-white" />
                </div>
                <span className="font-heading font-bold text-xl text-white">KisanConnect</span>
              </div>
              <p className="text-white/60 text-sm font-medium max-w-sm leading-relaxed">
                Empowering Indian farmers with AI-driven insights, modern marketplace, and expert guidance for sustainable agriculture.
              </p>
            </div>
            <div>
              <h4 className="font-heading font-semibold text-white mb-4">Platform</h4>
              <div className="space-y-2">
                <Link to="/crop-recommendation" className="block text-sm text-white/60 hover:text-white transition-colors">Crop Recommendation</Link>
                <Link to="/fertilizer-recommendation" className="block text-sm text-white/60 hover:text-white transition-colors">Fertilizer Guide</Link>
                <Link to="/marketplace" className="block text-sm text-white/60 hover:text-white transition-colors">Marketplace</Link>
                <Link to="/chat" className="block text-sm text-white/60 hover:text-white transition-colors">AI Assistant</Link>
              </div>
            </div>
            <div>
              <h4 className="font-heading font-semibold text-white mb-4">Company</h4>
              <div className="space-y-2">
                <span className="block text-sm text-white/60">About Us</span>
                <span className="block text-sm text-white/60">Contact</span>
                <span className="block text-sm text-white/60">Privacy Policy</span>
                <span className="block text-sm text-white/60">Terms of Service</span>
              </div>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-white/10 text-center">
            <p className="text-white/40 text-sm">&copy; 2025 KisanConnect. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
