import React, { useState } from 'react';
import { Send, MapPin, Phone, Mail } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../context/ToastContext';

export function StaticInfoPage({
  type,
}: {
  type: 'about' | 'contact' | 'terms' | 'privacy';
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await api('/public/contact', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSent(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
      showToast('Message sent! Thank you for contacting FixMate.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Could not send message.', 'error');
    } finally {
      setSending(false);
    }
  };

  if (type === 'contact') {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#FF6B00] mb-1.5">
            Get In Touch
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white">Contact FixMate</h1>
          <p className="text-sm text-slate-400 mt-1.5">
            Questions about a booking, technician onboarding, or platform feedback? Drop us a message.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-5 fm-card p-6 space-y-5">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#FF6B00] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white text-sm">Headquarters (Demo)</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Karur, Tamil Nadu • Serving 16+ cities statewide
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#FF6B00] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white text-sm">Support Helpline (Demo)</p>
                <p className="text-xs text-slate-400 mt-0.5">+91 98400 00000</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#FF6B00] shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white text-sm">Email</p>
                <p className="text-xs text-slate-400 mt-0.5">support@fixmate.in</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleContact} className="md:col-span-7 fm-card p-6 space-y-4">
            {sent && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-200">
                Your message was saved to our database. An admin can review it in the Admin Dashboard.
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                required
                placeholder="Your Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="fm-input"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="fm-input"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="tel"
                placeholder="Phone (optional)"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="fm-input"
              />
              <input
                type="text"
                required
                placeholder="Subject"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="fm-input"
              />
            </div>
            <textarea
              rows={4}
              required
              minLength={10}
              placeholder="Write your message..."
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="fm-input resize-none"
            />
            <button type="submit" disabled={sending} className="fm-btn-primary text-sm">
              {sending ? 'Sending...' : 'Send Message'}
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  const content = {
    about: {
      title: 'About FixMate',
      lead: 'Find • Book • Get It Fixed — built to make home maintenance simple across Tamil Nadu.',
      sections: [
        {
          h: 'Our Mission',
          p: 'FixMate connects households in Karur, Chennai, Coimbatore, Trichy, Madurai, Salem, and beyond with skilled local service professionals through one fast, transparent platform.',
        },
        {
          h: 'Transparent Architecture',
          p: 'Every booking receives a unique ID, live 6-stage status tracking, clear cost breakdown, and role-based workflows across Customer, Technician, and Admin portals.',
        },
        {
          h: 'Demo Notice',
          p: 'This running build ships with clearly marked sample demo technicians, Cash on Service demo confirmation, and a test-mode online payment flow without charging real money.',
        },
      ],
    },
    terms: {
      title: 'Terms of Service',
      lead: 'Simple, transparent terms governing use of the FixMate platform.',
      sections: [
        {
          h: '1. Bookings & Cancellations',
          p: 'Customers may cancel eligible bookings while in Pending, Confirmed, or Technician Assigned status. Once a technician is On The Way or service has started, cancellations are restricted.',
        },
        {
          h: '2. Technician Approvals',
          p: 'All newly registered technician accounts remain Pending until reviewed and approved by a FixMate administrator.',
        },
        {
          h: '3. Demo Environment',
          p: 'Demo technician profiles and simulated payment flows are provided purely for functional preview and do not constitute binding service contracts or real financial transactions.',
        },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      lead: 'How FixMate handles your account, address, and booking information.',
      sections: [
        {
          h: 'Data Storage & Security',
          p: 'Passwords are encrypted using bcrypt hashing, API routes enforce server-side role-based authorization, and uploaded files are strictly validated for type and size.',
        },
        {
          h: 'Location Selection',
          p: 'FixMate never requires GPS access. Customers manually pick their city in Tamil Nadu to browse matching service providers.',
        },
        {
          h: 'Payments',
          p: 'FixMate never stores card numbers or UPI PINs. Online checkout runs in test mode unless real gateway credentials are configured securely via environment variables.',
        },
      ],
    },
  }[type];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6">
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-widest text-[#FF6B00]">FixMate</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">{content.title}</h1>
        <p className="text-base text-slate-400">{content.lead}</p>
      </div>
      <div className="fm-card p-6 sm:p-8 space-y-6">
        {content.sections.map((s) => (
          <div key={s.h} className="space-y-1.5">
            <h2 className="text-lg font-bold text-white">{s.h}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{s.p}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

