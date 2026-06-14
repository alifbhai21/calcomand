import { Shield, Lock, Eye, Check, FileText, ArrowLeft } from 'lucide-react';

interface PrivacyViewProps {
  onBack: () => void;
}

export default function PrivacyView({ onBack }: PrivacyViewProps) {
  const lastUpdated = 'June 13, 2026';

  const sections = [
    { id: '1-intro', title: '1. Introduction & Overview' },
    { id: '2-data-collect', title: '2. Information We Collect' },
    { id: '3-cookies', title: '3. Web Cookies & Ad Tracking Data' },
    { id: '4-adsense', title: '4. Google AdSense & Third-Party Vendors' },
    { id: '5-analytics', title: '5. Google Analytics Services' },
    { id: '6-security', title: '6. Strict Data Security Protocols' },
    { id: '7-rights', title: '7. Your GDPR & CCPA User Privacy Rights' },
    { id: '8-contact', title: '8. Legal Representative Contacts' }
  ];

  const handleScrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <article className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-100 p-8 sm:p-12 shadow-sm font-sans" id="privacy-policy-container">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="mb-8 flex items-center gap-2 text-xs font-bold text-[#0D9488] hover:text-[#0b7c72] uppercase tracking-wider transition-colors cursor-pointer"
        id="privacy-back-btn"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </button>

      {/* Header */}
      <header className="mb-8 pb-6 border-b border-slate-100">
        <span className="text-[10px] font-black tracking-widest text-[#0D9488] bg-[#0D9488]/5 py-1.5 px-3 rounded-full uppercase">
          Compliance Standard
        </span>
        <h1 className="mt-4 text-3xl font-extrabold text-slate-900 tracking-tight">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
          Last Updated: {lastUpdated} · GDPR &amp; CCPA Audit-Ready
        </p>
      </header>

      {/* Overview stats icons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 text-xs font-sans">
        <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <Lock className="h-5 w-5 text-[#0D9488] shrink-0" />
          <div>
            <span className="block font-extrabold text-slate-900">Zero Server Logging</span>
            <span className="text-[11px] text-slate-500 font-medium">All math processed client-side.</span>
          </div>
        </div>
        <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <Eye className="h-5 w-5 text-[#0D9488] shrink-0" />
          <div>
            <span className="block font-extrabold text-slate-900">100% Transparency</span>
            <span className="text-[11px] text-slate-500 font-medium font-sans">No hidden cookies or sales bias.</span>
          </div>
        </div>
        <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <Shield className="h-5 w-5 text-[#0D9488] shrink-0" />
          <div>
            <span className="block font-extrabold text-slate-900">AdSense Compliant</span>
            <span className="text-[11px] text-slate-500 font-medium">Full consent toggling support.</span>
          </div>
        </div>
      </div>

      {/* Table of Contents */}
      <nav className="p-6 bg-slate-50 border border-slate-150 rounded-2xl mb-8">
        <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest mb-3 flex items-center gap-2">
          <FileText className="h-4 w-4 text-[#0D9488]" />
          Table of Contents
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-sans">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => handleScrollToSection(section.id)}
              className="text-left font-bold text-[#0D9488] hover:text-[#0b7c72] hover:underline cursor-pointer"
            >
              • {section.title}
            </button>
          ))}
        </div>
      </nav>

      {/* Legal Prose Content */}
      <section className="prose prose-slate text-xs sm:text-sm leading-relaxed text-slate-600 font-medium space-y-6">
        
        {/* Intro */}
        <div id="1-intro" className="pt-4 border-t border-slate-100">
          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-2 text-[#0D9488]">
            1. Introduction &amp; Overview
          </h2>
          <p>
            Welcome to FinCalc Pro (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;). We operate the FinCalc Pro platform. We value your digital security and privacy above everything. This privacy documents outlines what exact data we capture, how it is referenced by third-party advertising vendors such as Google AdSense, cookie policies, and your legal administrative resource paths.
          </p>
        </div>

        {/* Collection */}
        <div id="2-data-collect" className="pt-4 border-t border-slate-100">
          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-2 text-[#0D9488]">
            2. Information We Collect
          </h2>
          <p>
            FinCalc Pro is structured to protect user identities:
          </p>
          <ul className="list-disc pl-5 my-2 space-y-1">
            <li>
              <strong>Financial Calculator Inputs:</strong> All values, variables, interest rates, and loan terms you configure are processed strictly locally in your browser memory. We never transmit or save your inputs to remote database clouds.
            </li>
            <li>
              <strong>Voluntary Lead Newsletter Submissions:</strong> When you subscribe to our voluntary newsletters, we collect your email address and reference calculator ID.
            </li>
            <li>
              <strong>Standard Server Telemetry:</strong> Standard browser parameters like IP addresses, basic browser strings, and routing referring tags are recorded for firewall security.
            </li>
          </ul>
        </div>

        {/* Cookies */}
        <div id="3-cookies" className="pt-4 border-t border-slate-100">
          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-2 text-[#0D9488]">
            3. Web Cookies &amp; Ad Tracking Data
          </h2>
          <p>
            We utilize standard browser cookies to save your settings preferences (such as selected currency USD vs EUR). You can easily audit or decline cookies altogether via your browser options page. Disabling cookies will not hinder access to any mathematical calculator on our catalog.
          </p>
        </div>

        {/* Google AdSense */}
        <div id="4-adsense" className="pt-4 border-t border-slate-100">
          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-2 text-[#0D9488]" id="adsense-heading">
            4. Google AdSense &amp; Third-Party Vendors
          </h2>
          <p>
            Google AdSense is integrated on FinCalc Pro to display tailored web banners:
          </p>
          <ul className="list-disc pl-5 my-2 space-y-2">
            <li>
              Google uses cookies (including DoubleClick &quot;DART&quot; cookies) to display advertising based on your visits to our platform and other sites globally.
            </li>
            <li>
              Users can opt-out of personalized advertising algorithms entirely by reviewing Google Ad Policies.
            </li>
          </ul>
        </div>

        {/* Google Analytics */}
        <div id="5-analytics" className="pt-4 border-t border-slate-100">
          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-2 text-[#0D9488]">
            5. Google Analytics Services
          </h2>
          <p>
            We utilize standard Google Analytics to gather anonymous aggregate audience traffic stats. This measures general page duration, standard country routing, referrers, and calculator feature utilization rates. It helps us optimize Core Web Vitals and load speeds.
          </p>
        </div>

        {/* Security */}
        <div id="6-security" className="pt-4 border-t border-slate-100">
          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-2 text-[#0D9488]">
            6. Strict Data Security Protocols
          </h2>
          <p>
            To prevent digital breaches, all data is wrapped under 256-bit Secure Sockets Layer (SSL) encryption protocols. Our web application host undergoes periodic network penetration tests to protect structural leads databases from breach hazards.
          </p>
        </div>

        {/* Rights */}
        <div id="7-rights" className="pt-4 border-t border-slate-100">
          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-2 text-[#0D9488]">
            7. Your GDPR &amp; CCPA User Privacy Rights
          </h2>
          <p>
            Pursuant to standard regional laws, visitors are entitled to these absolute privileges:
          </p>
          <ul className="list-disc pl-5 my-1.5 space-y-1">
            <li><strong>Right to be forgotten:</strong> Request that we delete your associated email address permanently.</li>
            <li><strong>Right to export:</strong> Download a JSON transcript of any records associated with you.</li>
            <li><strong>Opt-Out rights:</strong> Opt-out of any third-party behavioral tracking loops immediately.</li>
          </ul>
        </div>

        {/* Contacts */}
        <div id="8-contact" className="pt-4 border-t border-slate-100">
          <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider mb-2 text-[#0D9488]">
            8. Legal Representative Contacts
          </h2>
          <p>
            For privacy audits or compliance-related reviews, send direct queries to our Data Privacy Officer:
            <br />• <strong>Email:</strong> compliance@fincalc.pro
            <br />• <strong>Legal Address:</strong> FinCalc Pro Compliance LLC, 84 Financial District Suite 400, Boston, MA 02110
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-12 pt-8 border-t border-slate-100 italic text-slate-400 text-xs font-semibold flex items-center justify-between">
        <span>© 2026 FinCalc Pro. Fully Certified.</span>
        <button
          onClick={onBack}
          className="px-5 py-2.5 border border-slate-200 hover:border-[#0D9488] bg-slate-50 rounded-xl text-slate-600 hover:text-[#0D9488] cursor-pointer font-bold text-xs font-sans transition-all duration-150"
        >
          &larr; Back to Home
        </button>
      </footer>
    </article>
  );
}
