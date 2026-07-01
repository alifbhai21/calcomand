import { HelpCircle } from 'lucide-react';

export default function HelpCenterView({ onBack }: { onBack: () => void }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#14b8a6]/10 flex items-center justify-center">
          <HelpCircle className="w-5 h-5 text-[#14b8a6]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#0f172a]">Help Center</h1>
          <p className="text-sm text-[#64748b]">Get support and find answers</p>
        </div>
      </div>
      <div className="bg-white rounded-xl border border-[#f1f5f9] shadow-sm p-12 text-center">
        <HelpCircle className="w-12 h-12 text-[#e5e7eb] mx-auto mb-4" />
        <h3 className="text-sm font-bold text-[#0f172a] mb-1">Help Center Coming Soon</h3>
        <p className="text-xs text-[#64748b] max-w-sm mx-auto">
          FAQs, tutorials, and support documentation will be available here.
        </p>
      </div>
    </div>
  );
}
