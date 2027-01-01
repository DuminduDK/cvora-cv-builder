import React, { useState } from 'react';
import { ChevronDown, Mail, ShieldCheck, CheckCircle2, Send } from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';
import { FAQ_ITEMS } from '../data/faq';

export const FAQPage: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const categories = Array.from(new Set(FAQ_ITEMS.map((f) => f.category)));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <SEOHead
        title="Frequently Asked Questions | CVora"
        description="Answers to common questions about CVora: ATS compatibility, CV vs resume, country-specific formats, privacy, local draft storage, and free PDF downloads."
        canonicalPath="/faq"
      />
      <div className="text-center mb-12">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#14243A] tracking-tight">Frequently Asked Questions</h1>
        <p className="text-[#64748B] mt-3">Everything you need to know about creating international CVs and cover letters with CVora.</p>
      </div>

      <div className="space-y-8">
        {categories.map((cat) => (
          <section key={cat}>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#2563EB] mb-3">{cat}</h2>
            <div className="space-y-3">
              {FAQ_ITEMS.map((item, idx) => {
                if (item.category !== cat) return null;
                const isOpen = openIdx === idx;
                return (
                  <div key={item.question} className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? null : idx)}
                      className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                    >
                      <span className="font-semibold text-[#14243A] text-sm sm:text-base">{item.question}</span>
                      <ChevronDown className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 pt-3 border-t border-slate-100 text-sm text-[#64748B] leading-relaxed">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sent' | 'fallback'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim() || 'Website Contact Inquiry',
          message: message.trim(),
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const data = isJson ? ((await res.json()) as { ok?: boolean; error?: string; details?: string }) : null;

      if (res.ok && isJson && data?.ok) {
        setStatus('sent');
      } else if (data?.error) {
        setStatus('fallback');
        setErrorMsg(
          data.details ? `${data.error} (${data.details})` : data.error
        );
      } else {
        setStatus('fallback');
        setErrorMsg(
          `Contact endpoint returned HTTP ${res.status}. If you just added RESEND_API_KEY in Netlify, please trigger a new deploy so the function picks it up.`
        );
      }
    } catch {
      setStatus('fallback');
      setErrorMsg('Could not reach the contact email endpoint. You can send directly via your email app below.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <SEOHead
        title="Contact CVora"
        description="Get in touch with the CVora team for feedback, country guide updates, or accessibility suggestions."
        canonicalPath="/contact"
      />
      <h1 className="text-3xl sm:text-4xl font-extrabold text-[#14243A] tracking-tight">Contact CVora</h1>
      <p className="text-[#64748B] mt-3 mb-8">
        Have feedback on a template, a suggestion for a country CV guide, or a question about freecvsite.cv? Send us a message below.
      </p>

      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-sm">
        {status === 'sent' ? (
          <div className="text-center py-8 space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-[#16A34A] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-[#14243A]">Message sent successfully</h2>
            <p className="text-sm text-[#64748B] max-w-md mx-auto">
              Thank you, {name}. Your message has been delivered to <strong>support@freecvsite.cv</strong>. We will reply to <strong>{email}</strong>.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatus('idle');
                setName('');
                setEmail('');
                setSubject('');
                setMessage('');
              }}
              className="text-sm font-semibold text-[#2563EB] hover:underline mt-2"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {status === 'fallback' && errorMsg && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 space-y-2">
                <p>{errorMsg}</p>
                <a
                  href={`mailto:support@freecvsite.cv?subject=${encodeURIComponent(subject || `CVora Inquiry from ${name}`)}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#2563EB] hover:underline"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Open in email client → support@freecvsite.cv
                </a>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#14243A] mb-1.5">Your Name</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                  placeholder="Alex Taylor"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14243A] mb-1.5">Email Address</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                  placeholder="alex@example.com"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1.5">Subject</label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                placeholder="Template suggestion, question, or feedback"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14243A] mb-1.5">Message</label>
              <textarea
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 focus:border-[#2563EB]"
                placeholder="Tell us how we can improve CVora..."
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
                <Mail className="w-3.5 h-3.5" />
                support@freecvsite.cv
              </span>
              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition-colors"
              >
                <Send className="w-4 h-4" />
                {sending ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export const PrivacyPolicyPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
    <SEOHead
      title="Privacy Policy | CVora"
      description="CVora is privacy-first: no account required, no cloud CV database, and local browser draft persistence."
      canonicalPath="/privacy-policy"
    />
    <div className="bg-white border border-[#E2E8F0] rounded-3xl p-8 sm:p-10 shadow-sm space-y-6">
      <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-700 text-xs font-semibold px-3 py-1 rounded-full">
        <ShieldCheck className="w-3.5 h-3.5" />
        Privacy-First Architecture
      </div>
      <h1 className="text-3xl font-extrabold text-[#14243A]">Privacy Policy</h1>
      <p className="text-sm text-[#64748B]">Last updated: {new Date().getFullYear()}</p>

      <div className="space-y-4 text-sm text-[#172033] leading-relaxed">
        <section>
          <h2 className="text-base font-bold text-[#14243A] mb-1.5">1. Local Browser Storage</h2>
          <p>
            CVora (<strong>freecvsite.cv</strong>) stores your CV drafts, cover letter drafts, and design preferences locally inside your browser’s <code>localStorage</code>. We do not operate a cloud database of user CVs, and we do not require registration, passwords, or email addresses.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-[#14243A] mb-1.5">2. No Unnecessary Data Transmission</h2>
          <p>
            Editing, template switching, ATS checklist reviews, local AI writing helpers, and PDF exports all execute directly inside your browser. Your personal CV information is never sent to analytics platforms or external servers unless you explicitly opt into an external AI integration configured by a site operator.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-[#14243A] mb-1.5">3. Your Control Over Local Data</h2>
          <p>
            You may export a JSON backup of your CV, delete individual drafts, or clear all locally stored CVora data directly from the CV Builder at any time. Remember that clearing browser cache or using private browsing mode may erase local drafts permanently.
          </p>
        </section>
      </div>
    </div>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
    <SEOHead
      title="Terms of Service | CVora"
      description="Terms of use for CVora (freecvsite.cv), the free international CV and cover letter builder."
      canonicalPath="/terms-of-service"
    />
    <div className="bg-white border border-[#E2E8F0] rounded-3xl p-8 sm:p-10 shadow-sm space-y-6">
      <h1 className="text-3xl font-extrabold text-[#14243A]">Terms of Service</h1>
      <p className="text-sm text-[#64748B]">Last updated: {new Date().getFullYear()}</p>

      <div className="space-y-4 text-sm text-[#172033] leading-relaxed">
        <section>
          <h2 className="text-base font-bold text-[#14243A] mb-1.5">1. Use of CVora</h2>
          <p>
            CVora provides browser-based tools to create, customize, and export CVs, resumes, and cover letters for personal job-seeking use. You remain solely responsible for the accuracy and truthfulness of all information you include in your documents.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-[#14243A] mb-1.5">2. Guidance &amp; Hiring Outcomes</h2>
          <p>
            Country-specific formatting guides, ATS checklists, and writing suggestions are provided as informational guidance based on general employment-market conventions. They do not constitute legal advice and do not guarantee interviews, ATS passage, or employment outcomes.
          </p>
        </section>
        <section>
          <h2 className="text-base font-bold text-[#14243A] mb-1.5">3. Local Draft Persistence</h2>
          <p>
            Because CVora stores drafts locally in your browser without cloud accounts, you are encouraged to download PDF or JSON backups of important documents. CVora is not liable for data loss caused by browser cache clearing or device changes.
          </p>
        </section>
      </div>
    </div>
  </div>
);
