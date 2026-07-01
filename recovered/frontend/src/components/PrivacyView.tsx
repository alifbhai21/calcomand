
1: import { Shield, Lock, Eye, Check, FileText, ArrowLeft } from 'lucide-react';
2: 
3: interface PrivacyViewProps {
4:   onBack: () => void;
5: }
6: 
7: export default function PrivacyView({ onBack }: PrivacyViewProps) {
8:   const lastUpdated = 'June 13, 2026';
9: 
10:   const sections = [
11:     { id: '1-intro', title: '1. Introduction & Overview' },
12:     { id: '2-data-collect', title: '2. Information We Collect' },
13:     { id: '3-cookies', title: '3. Web Cookies & Ad Tracking Data' },
14:     { id: '4-adsense', title: '4. Google AdSense & Third-Party Vendors' },
15:     { id: '5-analytics', title: '5. Google Analytics Services' },
16:     { id: '6-security', title: '6. Strict Data Security Protocols' },
17:     { id: '7-rights', title: '7. Your GDPR & CCPA User Privacy Rights' },
18:     { id: '8-contact', title: '8. Legal Representative Contacts' }
19:   ];
20: 
21:   const handleScrollToSection = (id: string) => {
22:     const element = document.getElementById(id);
23:     if (element) {
24:       element.scrollIntoView({ behavior: 'smooth', block: 'start' });
25:     }
26:   };
27: 
28:   return (
29:     <article className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-100 p-8 sm:p-12 shadow-sm font-sans" id="privacy-policy-container">
30:       {/* Back Button */}
31:       <button
32:         onClick={onBack}
33:         className="mb-8 flex items-center gap-2 text-xs font-bold text-[#0D9488] hover:text-[#0b7c72] uppercase tracking-wider transition-colors cursor-pointer"
34:         id="privacy-back-btn"
35:       >
36:         <ArrowLeft className="h-4 w-4" />
37:         Back to Dashboard
38:       </button>
39: 
40:       {/* Header */}
41:       <header className="mb-8 pb-6 border-b border-slate-100">
42:         <span className="text-[10px] font-black tracking-widest text-[#0D9488] bg-[#0D9488]/5 py-1.5 px-3 rounded-full uppercase">
43:           Compliance Standard
44:         </span>
45:         <h1 className="mt-4 text-3xl font-extrabold text-slate-900 tracking-tight">
46:           Privacy Policy
47:         </h1>
48:         <p className="mt-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
49:           Last Updated: {lastUpdated} · GDPR &amp; CCPA Audit-Ready
50:         </p>

(Showing lines 1-50 of 219. Use offset=51 to continue.)
