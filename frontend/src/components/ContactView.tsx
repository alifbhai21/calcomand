import React, { useState } from 'react';
import { Mail, MessageSquare, ChevronDown, CheckCircle, AlertTriangle, Send, ArrowLeft } from 'lucide-react';

interface ContactViewProps {
  onBack: () => void;
}

interface FaqItem {
  q: string;
  a: string;
}

export default function ContactView({ onBack }: ContactViewProps) {
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'General Question',
    message: ''
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // FAQ state
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  const faqItems: FaqItem[] = [
    {
      q: 'How accurate are the calculators on CalcCommand?',
      a: 'Extremely accurate. Our calculations are designed using standard consumer financial mathematical equations used by certified banks and tax regulators. All numbers resolve precisely up to 4 decimal figures. However, regional tax laws, municipal insurance rates, and corporate fees can vary. We strongly recommend consulting qualified professionals for binding contracts.'
    },
    {
      q: 'Are the calculators really free to use forever?',
      a: 'Yes, 100% free. We never implement monthly subscriptions, premium unlocks, token rates, or request bank credentials. Our operations are funded entirely through transparent contextual web advertisements and brand sponsorships.'
    },
    {
      q: 'Do I need to sign up or create an account to start?',
      a: 'No. Every calculator on our site loads instantly without requiring registration, logins, phone numbers, or emails. All calculator computations happen entirely in browser memory ensuring supreme privacy.'
    },
    {
      q: 'Can I export or save my calculations and amortization tables?',
      a: 'Yes. Most of our comprehensive calculators, including our Mortgage and Loan EMI tools, feature inline CSV/Spreadsheet exports, visual ledger audits, printable tables, and direct link generation, allowing you to save or share your financial timelines with clients.'
    }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(false);
    setErrorMsg('');

    // Client-side Validation helper
    if (!formData.name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!formData.email.trim() || !formData.email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!formData.message.trim() || formData.message.length < 10) {
      setErrorMsg('Please enter a message of at least 10 characters.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setSuccess(true);
        // Clear form
        setFormData({
          name: '',
          email: '',
          subject: 'General Question',
          message: ''
        });
      } else {
        setErrorMsg(result.error || 'Server rejected message. Please try again.');
      }
    } catch (err) {
      setErrorMsg('Connection failure to our servers. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 font-sans" id="contact-page-wrapper">
      
      {/* 1. SECTION: HERO AND FORM */}
      <article className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-[0_4px_20px_rgba(0,0,0,0.04)] relative overflow-hidden">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="mb-8 flex items-center gap-2 text-xs font-bold text-[#14B8A6] hover:text-[#0F766E] uppercase tracking-wider transition-colors cursor-pointer"
          id="contact-back-btn"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </button>

        <header className="mb-8 text-center sm:text-left">
          <span className="text-[10px] font-black tracking-widest text-[#14B8A6] bg-[#14B8A6]/5 py-1.5 px-3 rounded-full uppercase border border-[#14B8A6]/10">
            Let's Collaborate
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Get In Touch
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-500 font-medium">
            Have questions, custom widget feedback, bug reports, or brand sponsorship inquiry? Drop us a line below and our response representatives will revert within 24 business hours.
          </p>
        </header>

        {/* Contact info cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 text-xs font-semibold">
          <div className="p-4 bg-white rounded-2xl border border-slate-200 flex items-center gap-3 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
            <div className="h-9 w-9 rounded-xl bg-[#14B8A6]/10 text-[#14B8A6] flex items-center justify-center shrink-0">
              <Mail className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="block font-bold text-slate-400 text-[10px] uppercase">Corporate Mailbox</span>
              <span className="text-slate-700 font-extrabold">support@fincalc.pro</span>
            </div>
          </div>
          <div className="p-4 bg-white rounded-2xl border border-slate-200 flex items-center gap-3 shadow-[0_4px_20px_rgba(0,0,0,0.04)]">
            <div className="h-9 w-9 rounded-xl bg-[#14B8A6]/10 text-[#14B8A6] flex items-center justify-center shrink-0">
              <MessageSquare className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="block font-bold text-slate-400 text-[10px] uppercase">Office Timings</span>
              <span className="text-slate-700 font-extrabold">Mon - Fri · 9:00 AM - 5:00 PM EST</span>
            </div>
          </div>
        </div>

        {/* Contact Form with real validation states */}
        <form onSubmit={handleSubmit} className="space-y-5 border-t border-slate-100 pt-6 font-sans">
          {success && (
            <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs sm:text-sm font-semibold rounded-2xl flex items-center gap-2.5 animate-fadeIn">
              <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
              <span>Thank you! Your inquiry was successfully recorded. We will contact you soon.</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 bg-red-50 border border-red-100 text-red-800 text-xs sm:text-sm font-semibold rounded-2xl flex items-center gap-2.5">
              <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="block text-xs font-extrabold text-slate-700 uppercase tracking-widest mb-1.5 px-0.5">
                Your Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                placeholder="e.g. Michael J. Scott"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 focus:border-[#14B8A6] focus:ring-1 focus:ring-[#14B8A6] rounded-xl px-4 py-3.5 fill-none outline-none transition-all"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-xs font-extrabold text-slate-700 uppercase tracking-widest mb-1.5 px-0.5">
                Your Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                required
                placeholder="e.g. mscott@dundermifflin.com"
                value={formData.email}
                onChange={handleInputChange}
                className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 focus:border-[#14B8A6] focus:ring-1 focus:ring-[#14B8A6] rounded-xl px-4 py-3.5 fill-none outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label htmlFor="subject" className="block text-xs font-extrabold text-slate-700 uppercase tracking-widest mb-1.5 px-0.5">
              Inquiry Subject Category
            </label>
            <div className="relative">
              <select
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                className="w-full text-xs font-semibold text-slate-700 bg-white border border-slate-200 focus:border-[#14B8A6] rounded-xl px-4 py-3.5 appearance-none outline-none cursor-pointer transition-all"
              >
                <option value="General Question">General Question</option>
                <option value="Bug Report">Bug Report</option>
                <option value="Feature Request">Feature Request</option>
                <option value="Business Inquiry">Business Inquiry</option>
              </select>
              <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 pointer-events-none text-slate-400" />
            </div>
          </div>

          <div>
            <label htmlFor="message" className="block text-xs font-extrabold text-slate-700 uppercase tracking-widest mb-1.5 px-0.5">
              Detailed Message
            </label>
            <textarea
              id="message"
              name="message"
              required
              rows={5}
              placeholder="Please provide your questions or comments..."
              value={formData.message}
              onChange={handleInputChange}
              className="w-full text-xs font-semibold text-slate-750 text-slate-900 bg-white border border-slate-200 focus:border-[#14B8A6] focus:ring-1 focus:ring-[#14B8A6] rounded-xl px-4 py-3.5 fill-none outline-none transition-all resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 bg-slate-900 hover:bg-[#14B8A6] text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-xs hover:shadow transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer ${
              loading ? 'opacity-80 cursor-not-allowed' : ''
            }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Transmitting Data...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Submit Secure Inquiry</span>
              </>
            )}
          </button>
        </form>
      </article>

      {/* 2. SECTION: FREQUENTLY ASKED QUESTIONS */}
      <section className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-[0_4px_20px_rgba(0,0,0,0.04)] font-sans" id="contact-faq-section">
        <header className="mb-6 pb-4 border-b border-slate-100">
          <h2 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2 font-sans">
            <MessageSquare className="h-5 w-5 text-[#14B8A6]" />
            Frequently Asked Questions
          </h2>
          <p className="text-xs text-slate-400 font-semibold uppercase mt-1 tracking-wider">
            Quick information about platform usage, parameters and storage
          </p>
        </header>

        <div className="space-y-3 font-sans">
          {faqItems.map((item, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-all duration-200"
            >
              <button
                onClick={() => setOpenFaqIdx(openFaqIdx === idx ? null : idx)}
                className="flex w-full items-center justify-between p-5 text-left text-xs sm:text-sm font-extrabold text-slate-800 hover:bg-[#14B8A6]/5 transition cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown className={`h-4.5 w-4.5 transition-transform duration-200 text-slate-400 ${
                  openFaqIdx === idx ? 'rotate-180 text-[#14B8A6]' : ''
                }`} />
              </button>
              {openFaqIdx === idx && (
                <div className="border-t border-slate-200 bg-white p-5 text-xs text-slate-600 font-medium leading-relaxed font-sans animate-fadeIn">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Footer Disclaimer */}
      <p className="text-center text-[10px] leading-relaxed text-slate-400 font-medium max-w-2xl mx-auto py-2">
        * Any inquiries submitted through the contact channels are held under physical security rules. No contact profiles are sold or leased to spam databases.
      </p>
    </div>
  );
}
