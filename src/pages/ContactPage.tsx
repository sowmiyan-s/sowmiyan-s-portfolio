import React, { useState } from 'react';
import {
  ArrowUpRight,
  Send,
  Loader2,
  Mail,
  Copy,
  Check,
  MapPin,
} from 'lucide-react';
import TechNav from '@/components/layout/TechNav';
import Footer from '@/components/layout/Footer';
import SEOKeywords from '@/components/common/SEOKeywords';
import SEO from '@/components/common/SEO';
import { FloatingCornerCloud } from '@/components/common/FloatingCornerCloud';
import { toast } from '@/hooks/use-toast';

const EMAIL = 'sowmiyan.s.dev@gmail.com';
const WHATSAPP_URL = `https://wa.me/919042561295?text=${encodeURIComponent(
  'Hi Sowmiyan, I saw your portfolio and would like to discuss an opportunity.'
)}`;

const categories = [
  'Full-Time Role',
  'AI / Software Project',
  'Technical Consulting',
  'General Inquiry',
];

const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState(categories[0]);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(EMAIL);
    setCopiedEmail(true);
    toast({
      title: 'Email Copied!',
      description: `${EMAIL} copied to clipboard.`,
    });
    setTimeout(() => setCopiedEmail(false), 2200);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !message.trim()) {
      toast({
        title: 'Missing Fields',
        description: 'Please enter your name, email, and message.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    const payload = {
      'Sender Name': name.trim(),
      'Sender Email': email.trim(),
      'Inquiry Type': category,
      Message: message.trim(),
      _subject: `[Portfolio Contact] ${category} from ${name.trim()}`,
      _replyto: email.trim(),
    };

    let delivered = false;

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${EMAIL}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) delivered = true;
    } catch (err) {
      console.warn('FormSubmit notice:', err);
    }

    if (!delivered) {
      try {
        const res2 = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: '099a224d-5878-43d9-959c-851532f6a6dc',
            name: name.trim(),
            email: email.trim(),
            subject: `[Portfolio Inquiry] ${category} from ${name.trim()}`,
            message: `Category: ${category}\n\n${message.trim()}`,
          }),
        });
        if (res2.ok) delivered = true;
      } catch (err2) {
        console.warn('Web3Forms notice:', err2);
      }
    }

    setIsSubmitting(false);

    if (delivered) {
      setName('');
      setEmail('');
      setMessage('');
      toast({
        title: 'Message Delivered',
        description: 'Thank you for reaching out! I will reply within 24 hours.',
      });
    } else {
      toast({
        title: 'Direct Email Option',
        description: `Please email directly at ${EMAIL}.`,
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="relative min-h-screen bg-[#FAFAF9] text-zinc-900 selection:bg-red-600 selection:text-white font-sans overflow-x-hidden">
      <SEO
        title="Contact Sowmiyan S — AI Engineer & Software Developer"
        description="Get in touch with Sowmiyan S for full-time engineering roles, freelance projects, and open collaborations."
        canonical="https://www.sowmiyan.me/contact"
      />
      <SEOKeywords />

      {/* Subtle Background Accents */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.035] bg-[radial-gradient(#18181B_1px,transparent_1px)] [background-size:24px_24px] z-0"
        aria-hidden="true"
      />
      <FloatingCornerCloud
        position="top-left"
        variant="white"
        duration={9}
        sizeClass="w-36 sm:w-48"
      />
      <div
        className="absolute right-0 top-48 w-[360px] sm:w-[460px] pointer-events-none opacity-[0.06] select-none z-0"
        aria-hidden="true"
      >
        <img src="/images/decorations/dragon.png" alt="" className="w-full h-auto" />
      </div>

      <TechNav />

      {/* Clean Editorial Header */}
      <header className="relative z-10 pt-24 sm:pt-36 w-full border-b-3 border-zinc-900 bg-white">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-10 lg:px-16 pb-6 sm:pb-10 flex flex-col gap-3 sm:gap-4">
          <h1 className="text-4xl sm:text-6xl lg:text-8xl font-black uppercase tracking-tight text-zinc-950 leading-none">
            CONTACT
          </h1>
          <div className="h-1.5 sm:h-2 w-32 sm:w-48 bg-red-600 border-2 border-zinc-900" />
          <p className="text-sm sm:text-lg text-zinc-600 font-sans max-w-2xl leading-relaxed">
            Open to full-time AI engineering roles, freelance systems, and technical collaborations.
          </p>
        </div>
      </header>

      {/* Clean 2-Column Contact Layout */}
      <main className="relative z-10 w-full max-w-7xl mx-auto pt-8 sm:pt-14 pb-16 sm:pb-24 px-4 sm:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 items-start">
          {/* Left Column: Photo + Direct Details */}
          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
            <div className="w-full aspect-[16/10] bg-zinc-950 border-3 border-zinc-900 shadow-[5px_5px_0px_#18181B] overflow-hidden">
              <img
                src="/images/contact-banner.jpg"
                alt="Sowmiyan S"
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="bg-white border-3 border-zinc-900 shadow-[5px_5px_0px_#18181B] p-5 sm:p-7 flex flex-col gap-5">
              <div>
                <h2 className="font-heading font-black text-lg sm:text-xl uppercase tracking-tight text-zinc-950">
                  Direct Contact
                </h2>
                <p className="text-xs sm:text-sm text-zinc-600 mt-1">
                  Typical response time: within 24 hours.
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-3 border-t-2 border-zinc-100 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-2 p-3 bg-stone-50 border-2 border-zinc-900">
                  <div className="flex items-center gap-2 min-w-0">
                    <Mail className="w-4 h-4 text-red-600 shrink-0" />
                    <span className="font-bold text-zinc-900 truncate">{EMAIL}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-zinc-900 hover:text-white border border-zinc-900 text-[11px] font-bold uppercase shrink-0 transition-colors cursor-pointer"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2 text-zinc-700 font-semibold px-1">
                  <MapPin className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Tamil Nadu, India · On-Site, Hybrid &amp; Remote</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <a
                  href={`mailto:${EMAIL}`}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-3 bg-red-600 hover:bg-zinc-950 text-white border-2 border-zinc-900 shadow-brutal-sm text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>Email</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </a>

                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-3 bg-emerald-600 hover:bg-emerald-700 text-white border-2 border-zinc-900 shadow-brutal-sm text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24">
                    <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.42a8.225 8.225 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.196 8.196 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24m4.52 11.66c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.02-1.25-.75-.67-1.26-1.5-1.41-1.75-.15-.25-.02-.39.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.34-.76-1.84-.2-.49-.4-.42-.56-.43h-.47c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.13.17 1.77 2.7 4.29 3.79.6.26 1.07.41 1.44.53.61.19 1.16.17 1.6.1.49-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.15-1.18-.06-.11-.23-.17-.48-.29z" />
                  </svg>
                  <span>WhatsApp</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Message Form */}
          <div className="lg:col-span-7 bg-white border-3 border-zinc-900 shadow-[6px_6px_0px_#18181B] p-5 sm:p-8 lg:p-10">
            <div className="pb-4 mb-5 border-b-2 border-zinc-900">
              <h2 className="text-xl sm:text-2xl font-heading font-black text-zinc-950 uppercase tracking-tight">
                Send a Message
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5 w-full">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="name"
                    className="text-xs font-sans font-bold uppercase tracking-wider text-zinc-800"
                  >
                    Your Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Chen"
                    className="w-full px-4 py-3 bg-stone-50 border-2 border-zinc-900 focus:outline-none focus:bg-white focus:border-red-600 font-sans text-sm text-zinc-950 placeholder:text-zinc-400 transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="email"
                    className="text-xs font-sans font-bold uppercase tracking-wider text-zinc-800"
                  >
                    Your Email <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-4 py-3 bg-stone-50 border-2 border-zinc-900 focus:outline-none focus:bg-white focus:border-red-600 font-sans text-sm text-zinc-950 placeholder:text-zinc-400 transition-colors"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-sans font-bold uppercase tracking-wider text-zinc-800">
                  Inquiry Type
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-2.5 py-2.5 text-[11px] sm:text-xs font-sans font-bold uppercase tracking-wide border-2 border-zinc-900 transition-all text-center cursor-pointer ${
                        category === cat
                          ? 'bg-zinc-950 text-white shadow-[2px_2px_0px_#DC2626]'
                          : 'bg-stone-50 hover:bg-stone-100 text-zinc-800'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="message"
                  className="text-xs font-sans font-bold uppercase tracking-wider text-zinc-800"
                >
                  Message <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell me about your team, role, or project..."
                  className="w-full px-4 py-3 bg-stone-50 border-2 border-zinc-900 focus:outline-none focus:bg-white focus:border-red-600 font-sans text-sm text-zinc-950 placeholder:text-zinc-400 transition-colors resize-y min-h-[130px]"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 bg-red-600 hover:bg-zinc-950 text-white border-2 border-zinc-900 shadow-brutal hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none font-sans text-sm font-black uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    <span>Send Message</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ContactPage;
