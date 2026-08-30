import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  User,
  Shield,
  Palette,
  Calculator,
  Bell,
  Eye,
  Crown,
  Key,
  Download,
  LifeBuoy,
  AlertTriangle,
  Save,
  CheckCircle,
  XCircle,
  ChevronDown,
  ChevronRight,
  Copy,
  RefreshCw,
  Trash2,
  Lock,
  Smartphone,
  Monitor,
  Sun,
  Moon,
  Upload,
  Mail,
  Phone,
  Globe,
  Clock,
  Languages,
  LogOut,
  CreditCard,
  FileText,
  Bug,
  Lightbulb,
  HelpCircle,
  ExternalLink,
  X,
  Camera,
  Info,
  RotateCcw,
  Database,
  Link,
  Zap,
} from 'lucide-react';

interface SettingsData {
  account: {
    fullName: string;
    username: string;
    phone: string;
    country: string;
    timezone: string;
    language: string;
    profilePhoto: string;
  };
  security: {
    twoFactorEnabled: boolean;
    lastPasswordChange: string | null;
  };
  appearance: {
    theme: string;
    accentColor: string;
    fontSize: number;
    compactMode: boolean;
    sidebarPosition: string;
  };
  calculatorPrefs: {
    defaultCurrency: string;
    numberFormat: string;
    decimalPlaces: number;
    interestType: string;
    autoSave: boolean;
    restoreSession: boolean;
  };
  notifications: {
    emailNotifs: boolean;
    pushNotifs: boolean;
    weeklySummary: boolean;
    monthlyReport: boolean;
    marketingEmails: boolean;
    securityAlerts: boolean;
  };
  privacy: {
    profileVisibility: string;
    cookiePrefs: string;
    dataCollection: boolean;
  };
  api: {
    apiKey: string;
    webhookUrl: string;
  };
  backup: {
    autoBackup: boolean;
  };
}

const DEFAULT_SETTINGS: SettingsData = {
  account: { fullName: '', username: '', phone: '', country: '', timezone: 'UTC', language: 'en', profilePhoto: '' },
  security: { twoFactorEnabled: false, lastPasswordChange: null },
  appearance: { theme: 'light', accentColor: '#2563EB', fontSize: 14, compactMode: false, sidebarPosition: 'left' },
  calculatorPrefs: { defaultCurrency: 'USD', numberFormat: 'us', decimalPlaces: 2, interestType: 'compound', autoSave: true, restoreSession: true },
  notifications: { emailNotifs: true, pushNotifs: true, weeklySummary: false, monthlyReport: false, marketingEmails: false, securityAlerts: true },
  privacy: { profileVisibility: 'private', cookiePrefs: 'all', dataCollection: true },
  api: { apiKey: '', webhookUrl: '' },
  backup: { autoBackup: false },
};

const COUNTRIES = ['United States','United Kingdom','Canada','Australia','Germany','France','India','Japan','Brazil','Singapore','Netherlands','Switzerland','Sweden','Norway','Denmark','New Zealand','South Korea','Spain','Italy','Mexico','South Africa','Ireland','Poland','Portugal','Argentina'];
const TIMEZONES = ['UTC','America/New_York','America/Chicago','America/Denver','America/Los_Angeles','Europe/London','Europe/Paris','Europe/Berlin','Asia/Tokyo','Asia/Shanghai','Asia/Kolkata','Asia/Singapore','Australia/Sydney','Pacific/Auckland','America/Sao_Paulo','Africa/Johannesburg'];
const LANGUAGES = [{ code: 'en', name: 'English' }, { code: 'es', name: 'Spanish' }, { code: 'fr', name: 'French' }, { code: 'de', name: 'German' }, { code: 'pt', name: 'Portuguese' }, { code: 'ja', name: 'Japanese' }, { code: 'zh', name: 'Chinese' }, { code: 'hi', name: 'Hindi' }, { code: 'ar', name: 'Arabic' }];
const CURRENCIES = ['USD','EUR','GBP','JPY','INR','CAD','AUD','CHF','CNY','BRL','SGD','SEK','NOK','DKK','NZD','KRW','MXN','ZAR','PLN','TRY','AED','SAR','THB','IDR','MYR'];

const ACCENT_COLORS = ['#2563EB','#6366F1','#EC4899','#F59E0B','#EF4444','#2563EB','#10B981','#3B82F6','#F97316','#0EA5E9'];

function Toast({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return (
    <motion.div initial={{ opacity: 0, y: -20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20, scale: 0.95 }}
      className={`fixed top-6 right-6 z-[100] flex items-center gap-3 px-5 py-3 shadow-lg border ${type === 'success' ? 'bg-[var(--surface)] border-[var(--accent)] text-[var(--accent)]' : 'bg-[var(--surface)] border-[var(--danger)] text-[var(--danger)]'}`}>
      {type === 'success' ? <CheckCircle className="w-5 h-5 shrink-0" /> : <XCircle className="w-5 h-5 shrink-0" />}
      <span className="text-sm font-[var(--font-lcd)]">{message}</span>
      <button onClick={onClose} className="ml-2 text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"><X className="w-4 h-4" /></button>
    </motion.div>
  );
}

function ConfirmModal({ title, message, confirmText, onConfirm, onCancel, danger }: {
  title: string; message: string; confirmText: string; onConfirm: () => void; onCancel: () => void; danger?: boolean;
}) {
  const [input, setInput] = useState('');
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[90] bg-black/60 flex items-center justify-center p-4" onClick={onCancel}>
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
        className="bg-[var(--surface)] border border-[var(--border)] shadow-2xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-10 h-10 flex items-center justify-center ${danger ? 'text-[var(--danger)]' : 'text-[var(--warning)]'}`}>
            <AlertTriangle className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-[var(--text)]">{title}</h3>
        </div>
        <p className="text-sm text-[var(--text-muted)] mb-4">{message}</p>
        <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder={`Type ${confirmText} to confirm`}
          className="w-full px-4 py-2.5 bg-[var(--input-bg)] border border-[var(--border)] text-[var(--text)] text-sm font-[var(--font-lcd)] focus:border-[var(--danger)] outline-none mb-4" />
        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="calc-key px-4 py-2 text-sm font-[var(--font-lcd)]">CANCEL</button>
          <button onClick={() => { if (input === confirmText) onConfirm(); }}
            disabled={input !== confirmText}
            className={`calc-key px-4 py-2 text-sm font-[var(--font-lcd)] ${input === confirmText ? (danger ? 'bg-[var(--danger)] text-white' : 'calc-key-accent') : 'opacity-40 cursor-not-allowed'}`}>
            CONFIRM
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Skeleton({ className }: React.PropsWithChildren<{ className?: string }>) {
  return <div className={`animate-pulse bg-[var(--input-bg)] ${className || ''}`} />;
}

function ToggleSwitch({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!enabled)} className={`flex gap-1`}>
      <span className={`px-3 py-1 text-[10px] font-[var(--font-lcd)] cursor-pointer transition-all ${enabled ? 'bg-[var(--text)] text-[var(--surface)]' : 'bg-[var(--input-bg)] text-[var(--text-muted)] border border-[var(--border)]'}`}>ON</span>
      <span className={`px-3 py-1 text-[10px] font-[var(--font-lcd)] cursor-pointer transition-all ${!enabled ? 'bg-[var(--text)] text-[var(--surface)]' : 'bg-[var(--input-bg)] text-[var(--text-muted)] border border-[var(--border)]'}`}>OFF</span>
    </button>
  );
}

function SectionCard({ icon: Icon, title, subtitle, children, defaultOpen }: {
  icon: any; title: string; subtitle: string; children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen ?? false);
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] overflow-hidden">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-4 px-5 py-4 text-left hover:bg-[var(--input-bg)] transition-colors cursor-pointer">
        <div className="w-9 h-9 bg-[var(--accent)]/10 flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4 text-[var(--accent)]" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-[var(--text)]">{title}</h3>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{subtitle}</p>
        </div>
        <span className="text-[var(--text-muted)] text-lg">{open ? '−' : '+'}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="px-5 pb-5 pt-1 border-t border-[var(--border)]">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FieldRow({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 py-3 border-b border-[var(--border)] last:border-b-0">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[var(--text)]">{label}</p>
        {description && <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{description}</p>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function TextInput({ value, onChange, placeholder, type, disabled }: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string; disabled?: boolean }) {
  return <input type={type || 'text'} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} disabled={disabled}
    className="w-full sm:w-64 px-3 py-2 bg-[var(--input-bg)] border border-[var(--border)] text-[var(--text)] text-sm font-[var(--font-lcd)] focus:border-[var(--accent)] outline-none disabled:opacity-50" />;
}

function SelectInput({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="w-full sm:w-64 px-3 py-2 bg-[var(--input-bg)] border border-[var(--border)] text-[var(--text)] text-sm font-[var(--font-lcd)] focus:border-[var(--accent)] outline-none cursor-pointer">
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

export default function SettingsView({ onBack }: { onBack: () => void }) {
  const [settings, setSettings] = useState<SettingsData>(DEFAULT_SETTINGS);
  const [original, setOriginal] = useState<SettingsData>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [savingAccount, setSavingAccount] = useState(false);
  const [savingSecurity, setSavingSecurity] = useState(false);
  const [savingAppearance, setSavingAppearance] = useState(false);
  const [savingCalcPrefs, setSavingCalcPrefs] = useState(false);
  const [savingNotifications, setSavingNotifications] = useState(false);
  const [savingPrivacy, setSavingPrivacy] = useState(false);
  const [savingApi, setSavingApi] = useState(false);
  const [savingBackup, setSavingBackup] = useState(false);
  const [savingAll, setSavingAll] = useState(false);
  const [savingDanger, setSavingDanger] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [confirmModal, setConfirmModal] = useState<{ title: string; message: string; confirmText: string; action: () => void; danger?: boolean } | null>(null);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [passwords, setPasswords] = useState({ current: '', newP: '', confirm: '' });
  const [sessions, setSessions] = useState<any[]>([]);
  const [subscription, setSubscription] = useState<any>(null);
  const photoRef = useRef<HTMLInputElement>(null);

  const hasChanges = JSON.stringify(settings) !== JSON.stringify(original);

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    let cancelled = false;

    const refreshIfNeeded = async (): Promise<boolean> => {
      try {
        const meRes = await fetch('/api/auth/me', { credentials: 'include' });
        if (meRes.ok) return true;
        if (meRes.status !== 401) return false;

        const refreshRes = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' });
        if (!refreshRes.ok) return false;

        const retryMe = await fetch('/api/auth/me', { credentials: 'include' });
        return retryMe.ok;
      } catch {
        return false;
      }
    };

    const fetchAll = async () => {
      setLoading(true);
      try {
        const authed = await refreshIfNeeded();
        if (cancelled) return;

        if (!authed) {
          sessionStorage.removeItem('authorizedUser');
          window.location.href = '/login';
          return;
        }

        const [settingsRes, sessionRes, subRes] = await Promise.allSettled([
          authFetch('/api/settings'),
          authFetch('/api/settings/security/sessions'),
          authFetch('/api/settings/subscription'),
        ]);
        if (settingsRes.status === 'fulfilled' && settingsRes.value.ok) {
          const data = await parseJsonResponse(settingsRes.value);
          if (data.success && data.settings) {
            const s = { ...DEFAULT_SETTINGS, ...data.settings };
            if (s.account && typeof s.account === 'object') s.account = { ...DEFAULT_SETTINGS.account, ...s.account };
            if (s.security && typeof s.security === 'object') s.security = { ...DEFAULT_SETTINGS.security, ...s.security };
            if (s.appearance && typeof s.appearance === 'object') s.appearance = { ...DEFAULT_SETTINGS.appearance, ...s.appearance };
            if (s.calculatorPrefs && typeof s.calculatorPrefs === 'object') s.calculatorPrefs = { ...DEFAULT_SETTINGS.calculatorPrefs, ...s.calculatorPrefs };
            if (s.notifications && typeof s.notifications === 'object') s.notifications = { ...DEFAULT_SETTINGS.notifications, ...s.notifications };
            if (s.privacy && typeof s.privacy === 'object') s.privacy = { ...DEFAULT_SETTINGS.privacy, ...s.privacy };
            if (s.api && typeof s.api === 'object') s.api = { ...DEFAULT_SETTINGS.api, ...s.api };
            if (s.backup && typeof s.backup === 'object') s.backup = { ...DEFAULT_SETTINGS.backup, ...s.backup };
            setSettings(s);
            setOriginal(JSON.parse(JSON.stringify(s)));
          }
        }
        if (sessionRes.status === 'fulfilled' && sessionRes.value.ok) {
          const sd = await parseJsonResponse(sessionRes.value);
          if (sd.success) setSessions(sd.sessions || []);
        }
        if (subRes.status === 'fulfilled' && subRes.value.ok) {
          const subd = await parseJsonResponse(subRes.value);
          if (subd.success) setSubscription(subd.subscription);
        }
      } catch {
        showToast('Failed to load settings.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
    return () => { cancelled = true; };
  }, [showToast]);

  const parseJsonResponse = async (res: Response) => {
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      const text = await res.text().catch(() => '');
      throw new Error(`Server returned ${res.status}: ${text.slice(0, 120) || 'non-JSON response'}`);
    }
    return res.json();
  };

  const authFetch = async (url: string, options: RequestInit = {}): Promise<Response> => {
    return fetch(url, { ...options, credentials: 'include' });
  };

  const saveSection = async (section: string, data: Record<string, any>, setSectionSaving: (v: boolean) => void) => {
    setSectionSaving(true);
    try {
      const res = await authFetch(`/api/settings/${section}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.status === 401) {
        sessionStorage.removeItem('authorizedUser');
        window.location.href = '/login';
        return;
      }
      const result = await parseJsonResponse(res);
      if (!res.ok || !result.success) throw new Error(result.error?.message || 'Save failed');
      if (result.settings) {
        const s = { ...settings, ...result.settings };
        setSettings(s);
        setOriginal(JSON.parse(JSON.stringify(s)));
      } else {
        setOriginal(JSON.parse(JSON.stringify({ ...settings, [section]: data })));
      }
      // Sync account fields to sessionStorage for Header/AuthenticatedLayout
      if (section === 'account') {
        try {
          const userStr = sessionStorage.getItem('authorizedUser');
          if (userStr) {
            const userObj = JSON.parse(userStr);
            if (data.fullName !== undefined) userObj.fullName = data.fullName;
            if (data.profilePhoto !== undefined) userObj.profilePhoto = data.profilePhoto;
            sessionStorage.setItem('authorizedUser', JSON.stringify(userObj));
            window.dispatchEvent(new Event('user-avatar-updated'));
          }
        } catch {}
      }
      showToast('Settings saved successfully.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to save settings.', 'error');
    } finally {
      setSectionSaving(false);
    }
  };

  const saveAll = async () => {
    setSavingAll(true);
    try {
      const payload = JSON.parse(JSON.stringify(settings));
      if (payload.account?.profilePhoto) {
        delete payload.account.profilePhoto;
      }
      const res = await authFetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        sessionStorage.removeItem('authorizedUser');
        window.location.href = '/login';
        return;
      }
      const result = await parseJsonResponse(res);
      if (!res.ok || !result.success) throw new Error(result.error?.message || 'Save failed');
      if (result.settings) {
        const merged = { ...result.settings };
        if (settings.account?.profilePhoto) {
          merged.account = { ...merged.account, profilePhoto: settings.account.profilePhoto };
        }
        setSettings(merged);
        setOriginal(JSON.parse(JSON.stringify(merged)));
      } else {
        setOriginal(JSON.parse(JSON.stringify(settings)));
      }
      // Sync account fields to sessionStorage
      try {
        const userStr = sessionStorage.getItem('authorizedUser');
        if (userStr) {
          const userObj = JSON.parse(userStr);
          if (settings.account?.fullName) userObj.fullName = settings.account.fullName;
          if (settings.account?.profilePhoto) userObj.profilePhoto = settings.account.profilePhoto;
          sessionStorage.setItem('authorizedUser', JSON.stringify(userObj));
          window.dispatchEvent(new Event('user-avatar-updated'));
        }
      } catch {}
      showToast('All settings saved.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to save.', 'error');
    } finally {
      setSavingAll(false);
    }
  };

  const update = <K extends keyof SettingsData>(section: K, field: keyof SettingsData[K], value: any) => {
    setSettings(prev => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
  };

  const compressImage = (file: File, maxWidth = 256, quality = 0.7): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ratio = Math.min(maxWidth / img.width, maxWidth / img.height, 1);
          canvas.width = img.width * ratio;
          canvas.height = img.height * ratio;
          const ctx = canvas.getContext('2d');
          if (!ctx) { reject(new Error('Canvas not supported')); return; }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = reader.result as string;
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { showToast('Photo must be under 5MB.', 'error'); return; }
    try {
      setSavingAccount(true);
      const base64 = await compressImage(file);
      update('account', 'profilePhoto', base64);
      const res = await authFetch('/api/settings/account', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profilePhoto: base64 }),
      });
      if (res.status === 401) {
        sessionStorage.removeItem('authorizedUser');
        window.location.href = '/login';
        return;
      }
      const result = await parseJsonResponse(res);
      if (!res.ok || !result.success) throw new Error(result.error?.message || 'Upload failed');
      if (result.settings) {
        const s = { ...settings, ...result.settings };
        setSettings(s);
        setOriginal(JSON.parse(JSON.stringify(s)));
      }
      // Sync profilePhoto to sessionStorage so Header and other components see it immediately
      try {
        const userStr = sessionStorage.getItem('authorizedUser');
        if (userStr) {
          const userObj = JSON.parse(userStr);
          userObj.profilePhoto = base64;
          sessionStorage.setItem('authorizedUser', JSON.stringify(userObj));
        }
      } catch {}
      // Dispatch custom event to notify all components to re-read avatar
      window.dispatchEvent(new Event('user-avatar-updated'));
      showToast('Profile photo updated.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to upload photo.', 'error');
    } finally {
      setSavingAccount(false);
      if (photoRef.current) photoRef.current.value = '';
    }
  };

  const handlePasswordChange = async () => {
    if (!passwords.current || !passwords.newP) { showToast('Please fill in all password fields.', 'error'); return; }
    if (passwords.newP !== passwords.confirm) { showToast('New passwords do not match.', 'error'); return; }
    if (passwords.newP.length < 8) { showToast('Password must be at least 8 characters.', 'error'); return; }
    setSavingSecurity(true);
    try {
      const res = await authFetch('/api/settings/security/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword: passwords.current, newPassword: passwords.newP }),
      });
      if (res.status === 401) {
        sessionStorage.removeItem('authorizedUser');
        window.location.href = '/login';
        return;
      }
      const result = await parseJsonResponse(res);
      if (!res.ok || !result.success) throw new Error(result.error?.message || 'Password change failed');
      setPasswords({ current: '', newP: '', confirm: '' });
      showToast('Password changed successfully.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to change password.', 'error');
    } finally {
      setSavingSecurity(false);
    }
  };

  const handleRegenerateApiKey = async () => {
    setSavingApi(true);
    try {
      const res = await authFetch('/api/settings/api-key/regenerate', { method: 'POST' });
      if (res.status === 401) {
        sessionStorage.removeItem('authorizedUser');
        window.location.href = '/login';
        return;
      }
      const result = await parseJsonResponse(res);
      if (!res.ok || !result.success) throw new Error(result.error?.message || 'Failed');
      update('api', 'apiKey', result.apiKey);
      setOriginal(prev => ({ ...prev, api: { ...prev.api, apiKey: result.apiKey } }));
      showToast('API key regenerated.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to regenerate key.', 'error');
    } finally {
      setSavingApi(false);
    }
  };

  const handleExportData = async () => {
    try {
      const res = await authFetch('/api/settings/backup/export', { method: 'POST' });
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `calccommand-backup-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Data exported successfully.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Export failed.', 'error');
    }
  };

  const handleDangerAction = async (endpoint: string, confirmText: string, successMsg: string) => {
    setConfirmModal({
      title: 'Are you sure?',
      message: `This action is irreversible. Type ${confirmText} to proceed.`,
      confirmText,
      danger: true,
      action: async () => {
        setConfirmModal(null);
        setSavingDanger(true);
        try {
          const res = await authFetch(`/api/settings/danger/${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ confirm: confirmText }),
          });
          const result = await parseJsonResponse(res);
          if (!res.ok || !result.success) throw new Error(result.error?.message || 'Action failed');
          if (result.settings) {
            setSettings(result.settings);
            setOriginal(JSON.parse(JSON.stringify(result.settings)));
          }
          showToast(successMsg, 'success');
        } catch (err: any) {
          showToast(err.message || 'Action failed.', 'error');
        } finally {
          setSavingDanger(false);
        }
      },
    });
  };

  const handleDeleteAccount = () => {
    setConfirmModal({
      title: 'Delete Account Permanently?',
      message: 'This will permanently delete your account, all history, favorites, and settings. Type DELETE_MY_ACCOUNT to proceed.',
      confirmText: 'DELETE_MY_ACCOUNT',
      danger: true,
      action: async () => {
        setConfirmModal(null);
        setSavingDanger(true);
        try {
          const res = await authFetch('/api/settings/danger/delete-account', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ confirm: 'DELETE_MY_ACCOUNT' }),
          });
          const result = await parseJsonResponse(res);
          if (!res.ok || !result.success) throw new Error(result.error?.message || 'Account deletion failed');
          sessionStorage.removeItem('authorizedUser');
          window.location.href = '/';
        } catch (err: any) {
          showToast(err.message || 'Failed to delete account.', 'error');
          setSavingDanger(false);
        }
      },
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Skeleton className="w-10 h-10 rounded-xl" />
          <div><Skeleton className="w-32 h-6 mb-2" /><Skeleton className="w-48 h-4" /></div>
        </div>
        {[1, 2, 3, 4, 5].map(i => (
          <Skeleton key={i} className="w-full h-20 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-32">
      <AnimatePresence>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>
      <AnimatePresence>
        {confirmModal && (
          <ConfirmModal title={confirmModal.title} message={confirmModal.message} confirmText={confirmModal.confirmText}
            onConfirm={confirmModal.action} onCancel={() => setConfirmModal(null)} danger={confirmModal.danger} />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="calc-key px-2 py-1.5 text-xs">←</button>
        <div>
          <h1 className="font-[var(--font-lcd)] text-sm text-[var(--text)] uppercase tracking-wider">SETTINGS</h1>
          <p className="text-[11px] text-[var(--text-muted)]">Manage account preferences and configuration</p>
        </div>
      </div>

      {/* 1. Account */}
      <SectionCard icon={User} title="Account" subtitle="Personal information and profile details" defaultOpen>
        <div className="space-y-1">
          {/* Profile Photo */}
          <FieldRow label="Profile Photo" description="JPG or PNG, max 2MB">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-[var(--accent)]/20 flex items-center justify-center overflow-hidden border border-[var(--accent)]">
                {settings.account.profilePhoto ? (
                  <img src={settings.account.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-lg font-bold text-[var(--accent)]">{(settings.account.fullName || 'U').charAt(0).toUpperCase()}</span>
                )}
              </div>
              <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
              <button onClick={() => photoRef.current?.click()} className="calc-key px-3 py-1.5 text-[10px] font-[var(--font-lcd)]">
                <Camera className="w-3 h-3 mr-1 inline" /> UPLOAD
              </button>
            </div>
          </FieldRow>

          <FieldRow label="Full Name" description="Displayed across the app">
            <TextInput value={settings.account.fullName} onChange={v => update('account', 'fullName', v)} placeholder="John Doe" />
          </FieldRow>
          <FieldRow label="Username" description="Unique handle for your profile">
            <TextInput value={settings.account.username} onChange={v => update('account', 'username', v)} placeholder="johndoe" />
          </FieldRow>
          <FieldRow label="Email" description="Used for login and notifications">
            <TextInput type="email" value={settings.account.email || ''} onChange={v => update('account', 'email' as any, v)} placeholder="john@example.com" />
          </FieldRow>
          <FieldRow label="Phone Number" description="Optional contact number">
            <TextInput type="tel" value={settings.account.phone} onChange={v => update('account', 'phone', v)} placeholder="+1 (555) 000-0000" />
          </FieldRow>
          <FieldRow label="Country" description="Your country of residence">
            <SelectInput value={settings.account.country} onChange={v => update('account', 'country', v)}
              options={[{ value: '', label: 'Select country' }, ...COUNTRIES.map(c => ({ value: c, label: c }))]} />
          </FieldRow>
          <FieldRow label="Time Zone" description="For accurate timestamps">
            <SelectInput value={settings.account.timezone} onChange={v => update('account', 'timezone', v)}
              options={TIMEZONES.map(t => ({ value: t, label: t }))} />
          </FieldRow>
          <FieldRow label="Language" description="Preferred display language">
            <SelectInput value={settings.account.language} onChange={v => update('account', 'language', v)}
              options={LANGUAGES.map(l => ({ value: l.code, label: l.name }))} />
          </FieldRow>
        </div>
        <div className="mt-4 flex justify-end">
          <button onClick={() => saveSection('account', settings.account, setSavingAccount)} disabled={savingAccount}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#14b8a6] hover:bg-[#0f766e] text-white text-sm font-semibold rounded-xl transition-all cursor-pointer disabled:opacity-50 shadow-sm">
            <Save className="w-4 h-4" /> {savingAccount ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </SectionCard>

      {/* 2. Security */}
      <SectionCard icon={Shield} title="Security" subtitle="Password, two-factor authentication, and sessions">
        <div className="space-y-1">
          <div className="py-3.5 border-b border-slate-50">
            <p className="text-sm font-semibold text-slate-800 mb-3">Change Password</p>
            <div className="space-y-3">
              <input type="password" value={passwords.current} onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))}
                placeholder="Current password" className="w-full sm:w-64 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#14b8a6] focus:ring-2 focus:ring-[#14b8a6]/10 outline-none" />
              <input type="password" value={passwords.newP} onChange={e => setPasswords(p => ({ ...p, newP: e.target.value }))}
                placeholder="New password (min 8 chars)" className="w-full sm:w-64 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#14b8a6] focus:ring-2 focus:ring-[#14b8a6]/10 outline-none" />
              <input type="password" value={passwords.confirm} onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))}
                placeholder="Confirm new password" className="w-full sm:w-64 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#14b8a6] focus:ring-2 focus:ring-[#14b8a6]/10 outline-none" />
              <button onClick={handlePasswordChange} disabled={savingSecurity || !passwords.current || !passwords.newP}
                className="flex items-center gap-2 px-4 py-2 bg-[#14b8a6] hover:bg-[#0f766e] text-white text-sm font-semibold rounded-xl transition-all cursor-pointer disabled:opacity-50">
                <Lock className="w-4 h-4" /> Update Password
              </button>
            </div>
            {settings.security.lastPasswordChange && (
              <p className="text-xs text-slate-400 mt-2">Last changed: {new Date(settings.security.lastPasswordChange).toLocaleDateString()}</p>
            )}
          </div>

          <FieldRow label="Two-Factor Authentication" description="Add an extra layer of security">
            <ToggleSwitch enabled={settings.security.twoFactorEnabled}
              onChange={v => { update('security', 'twoFactorEnabled', v); saveSection('security', { twoFactorEnabled: v }, setSavingSecurity); }} />
          </FieldRow>

          <div className="py-3.5">
            <p className="text-sm font-semibold text-slate-800 mb-3">Active Sessions</p>
            {sessions.length > 0 ? (
              <div className="space-y-2">
                {sessions.map((s: any, i: number) => (
                  <div key={i} className="flex items-center gap-3 px-3 py-2 bg-slate-50 rounded-xl">
                    <Smartphone className="w-4 h-4 text-slate-400" />
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-slate-700">{s.label}</p>
                      <p className="text-xs text-slate-400">{new Date(s.loginAt).toLocaleString()}</p>
                    </div>
                    {s.current && <span className="text-[10px] font-bold text-[#14b8a6] bg-[#14b8a6]/10 px-2 py-0.5 rounded-full">Current</span>}
                  </div>
                ))}
              </div>
            ) : <p className="text-xs text-slate-400">No session data available.</p>}
          </div>

          <div className="pt-2">
            <button onClick={() => {
              setConfirmModal({
                title: 'Logout All Devices?',
                message: 'This will sign you out of all other sessions. You will remain logged in here.',
                confirmText: 'LOGOUT_ALL',
                action: async () => {
                  setConfirmModal(null);
                  try {
                    const res = await authFetch('/api/settings/security/logout-all', { method: 'POST' });
                    const result = await parseJsonResponse(res);
                    if (result.success) showToast('All other sessions logged out.', 'success');
                  } catch { showToast('Failed to logout sessions.', 'error'); }
                },
              });
            }} className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors cursor-pointer">
              <LogOut className="w-4 h-4" /> Logout All Devices
            </button>
          </div>
        </div>
      </SectionCard>

      {/* 3. Appearance */}
      <SectionCard icon={Palette} title="Appearance" subtitle="Theme, colors, font size, and layout">
        <div className="space-y-1">
          <FieldRow label="Theme" description="Choose your preferred color scheme">
            <div className="flex gap-2">
              {[
                { value: 'light', icon: Sun, label: 'Light' },
                { value: 'dark', icon: Moon, label: 'Dark' },
                { value: 'system', icon: Monitor, label: 'System' },
              ].map(t => (
                <button key={t.value} onClick={() => { update('appearance', 'theme', t.value); saveSection('appearance', { ...settings.appearance, theme: t.value }, setSavingAppearance); }}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                    settings.appearance.theme === t.value ? 'bg-[#14b8a6] text-white border-transparent shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:border-[#14b8a6]/40'
                  }`}>
                  <t.icon className="w-4 h-4" /> {t.label}
                </button>
              ))}
            </div>
          </FieldRow>

          <FieldRow label="Accent Color" description="Personalize the app accent">
            <div className="flex gap-2 flex-wrap">
              {ACCENT_COLORS.map(c => (
                <button key={c} onClick={() => { update('appearance', 'accentColor', c); saveSection('appearance', { ...settings.appearance, accentColor: c }, setSavingAppearance); }}
                  className={`w-8 h-8 rounded-full border-2 transition-all cursor-pointer ${settings.appearance.accentColor === c ? 'border-slate-900 scale-110' : 'border-transparent hover:scale-110'}`}
                  style={{ backgroundColor: c }} />
              ))}
            </div>
          </FieldRow>

          <FieldRow label="Font Size" description={`${settings.appearance.fontSize}px`}>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">12</span>
              <input type="range" min={12} max={18} value={settings.appearance.fontSize}
                onChange={e => update('appearance', 'fontSize', Number(e.target.value))}
                onMouseUp={() => saveSection('appearance', settings.appearance, setSavingAppearance)}
                className="w-32 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#14b8a6]" />
              <span className="text-xs text-slate-400">18</span>
            </div>
          </FieldRow>

          <FieldRow label="Compact Mode" description="Reduce spacing and padding">
            <ToggleSwitch enabled={settings.appearance.compactMode}
              onChange={v => { update('appearance', 'compactMode', v); saveSection('appearance', { ...settings.appearance, compactMode: v }, setSavingAppearance); }} />
          </FieldRow>

          <FieldRow label="Sidebar Position" description="Place sidebar on left or right">
            <div className="flex gap-2">
              {['left', 'right'].map(p => (
                <button key={p} onClick={() => { update('appearance', 'sidebarPosition', p); saveSection('appearance', { ...settings.appearance, sidebarPosition: p }, setSavingAppearance); }}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer capitalize ${
                    settings.appearance.sidebarPosition === p ? 'bg-[#14b8a6] text-white border-transparent' : 'bg-white text-slate-600 border-slate-200 hover:border-[#14b8a6]/40'
                  }`}>
                  {p}
                </button>
              ))}
            </div>
          </FieldRow>
        </div>
      </SectionCard>

      {/* 4. Calculator Preferences */}
      <SectionCard icon={Calculator} title="Calculator Preferences" subtitle="Default currency, number format, and behavior">
        <div className="space-y-1">
          <FieldRow label="Default Currency" description="Used across all calculators">
            <SelectInput value={settings.calculatorPrefs.defaultCurrency} onChange={v => update('calculatorPrefs', 'defaultCurrency', v)}
              options={CURRENCIES.map(c => ({ value: c, label: c }))} />
          </FieldRow>
          <FieldRow label="Number Format" description="Regional number formatting">
            <SelectInput value={settings.calculatorPrefs.numberFormat} onChange={v => update('calculatorPrefs', 'numberFormat', v)}
              options={[{ value: 'us', label: 'US (1,234.56)' }, { value: 'eu', label: 'EU (1.234,56)' }, { value: 'in', label: 'India (12,34,567.89)' }, { value: 'uk', label: 'UK (1,234.56)' }]} />
          </FieldRow>
          <FieldRow label="Decimal Places" description={`Showing ${settings.calculatorPrefs.decimalPlaces} decimal places`}>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">0</span>
              <input type="range" min={0} max={6} value={settings.calculatorPrefs.decimalPlaces}
                onChange={e => update('calculatorPrefs', 'decimalPlaces', Number(e.target.value))}
                onMouseUp={() => saveSection('calculator-prefs', settings.calculatorPrefs, setSavingCalcPrefs)}
                className="w-32 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#14b8a6]" />
              <span className="text-xs text-slate-400">6</span>
            </div>
          </FieldRow>
          <FieldRow label="Default Interest Type" description="Simple or compound interest">
            <div className="flex gap-2">
              {['compound', 'simple'].map(t => (
                <button key={t} onClick={() => { update('calculatorPrefs', 'interestType', t); saveSection('calculator-prefs', { ...settings.calculatorPrefs, interestType: t }, setSavingCalcPrefs); }}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer capitalize ${
                    settings.calculatorPrefs.interestType === t ? 'bg-[#14b8a6] text-white border-transparent' : 'bg-white text-slate-600 border-slate-200 hover:border-[#14b8a6]/40'
                  }`}>
                  {t}
                </button>
              ))}
            </div>
          </FieldRow>
          <FieldRow label="Auto Save Calculations" description="Automatically save results to history">
            <ToggleSwitch enabled={settings.calculatorPrefs.autoSave}
              onChange={v => { update('calculatorPrefs', 'autoSave', v); saveSection('calculator-prefs', { ...settings.calculatorPrefs, autoSave: v }, setSavingCalcPrefs); }} />
          </FieldRow>
          <FieldRow label="Restore Last Session" description="Reopen the last calculator on login">
            <ToggleSwitch enabled={settings.calculatorPrefs.restoreSession}
              onChange={v => { update('calculatorPrefs', 'restoreSession', v); saveSection('calculator-prefs', { ...settings.calculatorPrefs, restoreSession: v }, setSavingCalcPrefs); }} />
          </FieldRow>
        </div>
      </SectionCard>

      {/* 5. Notifications */}
      <SectionCard icon={Bell} title="Notifications" subtitle="Email, push, and digest preferences">
        <div className="space-y-1">
          <FieldRow label="Email Notifications" description="Receive updates via email">
            <ToggleSwitch enabled={settings.notifications.emailNotifs}
              onChange={v => { update('notifications', 'emailNotifs', v); saveSection('notifications', { ...settings.notifications, emailNotifs: v }, setSavingNotifications); }} />
          </FieldRow>
          <FieldRow label="Push Notifications" description="Browser push notifications">
            <ToggleSwitch enabled={settings.notifications.pushNotifs}
              onChange={v => { update('notifications', 'pushNotifs', v); saveSection('notifications', { ...settings.notifications, pushNotifs: v }, setSavingNotifications); }} />
          </FieldRow>
          <FieldRow label="Weekly Summary" description="Receive a weekly usage digest">
            <ToggleSwitch enabled={settings.notifications.weeklySummary}
              onChange={v => { update('notifications', 'weeklySummary', v); saveSection('notifications', { ...settings.notifications, weeklySummary: v }, setSavingNotifications); }} />
          </FieldRow>
          <FieldRow label="Monthly Report" description="Detailed monthly analytics email">
            <ToggleSwitch enabled={settings.notifications.monthlyReport}
              onChange={v => { update('notifications', 'monthlyReport', v); saveSection('notifications', { ...settings.notifications, monthlyReport: v }, setSavingNotifications); }} />
          </FieldRow>
          <FieldRow label="Marketing Emails" description="Product updates and offers">
            <ToggleSwitch enabled={settings.notifications.marketingEmails}
              onChange={v => { update('notifications', 'marketingEmails', v); saveSection('notifications', { ...settings.notifications, marketingEmails: v }, setSavingNotifications); }} />
          </FieldRow>
          <FieldRow label="Security Alerts" description="Login and suspicious activity alerts">
            <ToggleSwitch enabled={settings.notifications.securityAlerts}
              onChange={v => { update('notifications', 'securityAlerts', v); saveSection('notifications', { ...settings.notifications, securityAlerts: v }, setSavingNotifications); }} />
          </FieldRow>
        </div>
      </SectionCard>

      {/* 6. Privacy */}
      <SectionCard icon={Eye} title="Privacy" subtitle="Profile visibility, cookies, and data control">
        <div className="space-y-1">
          <FieldRow label="Profile Visibility" description="Who can see your profile">
            <SelectInput value={settings.privacy.profileVisibility} onChange={v => { update('privacy', 'profileVisibility', v); saveSection('privacy', { ...settings.privacy, profileVisibility: v }, setSavingPrivacy); }}
              options={[{ value: 'public', label: 'Public' }, { value: 'private', label: 'Private' }]} />
          </FieldRow>
          <FieldRow label="Cookie Preferences" description="Manage tracking cookies">
            <SelectInput value={settings.privacy.cookiePrefs} onChange={v => { update('privacy', 'cookiePrefs', v); saveSection('privacy', { ...settings.privacy, cookiePrefs: v }, setSavingPrivacy); }}
              options={[{ value: 'all', label: 'Accept All' }, { value: 'essential', label: 'Essential Only' }, { value: 'none', label: 'Reject All' }]} />
          </FieldRow>
          <FieldRow label="Data Collection" description="Allow anonymous usage analytics">
            <ToggleSwitch enabled={settings.privacy.dataCollection}
              onChange={v => { update('privacy', 'dataCollection', v); saveSection('privacy', { ...settings.privacy, dataCollection: v }, setSavingPrivacy); }} />
          </FieldRow>

          <div className="pt-3 flex flex-wrap gap-3">
            <button onClick={handleExportData}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#14b8a6] bg-[#14b8a6]/5 hover:bg-[#14b8a6]/10 rounded-xl transition-colors cursor-pointer">
              <Download className="w-4 h-4" /> Download My Data
            </button>
            <button onClick={() => handleDangerAction('delete-history', 'DELETE_MY_HISTORY', 'Calculation history deleted.')}
              className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors cursor-pointer">
              <Trash2 className="w-4 h-4" /> Delete Calculation History
            </button>
          </div>
        </div>
      </SectionCard>

      {/* 7. Premium */}
      <SectionCard icon={Crown} title="Premium" subtitle="Subscription plan, billing, and payment">
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-[#14b8a6]/5 to-[#14b8a6]/10 rounded-xl border border-[#14b8a6]/20">
            <div>
              <p className="text-sm font-bold text-slate-900 capitalize">{subscription?.plan || 'Free'} Plan</p>
              <p className="text-xs text-slate-500 mt-0.5">
                {subscription?.status === 'active' ? 'Active' : subscription?.plan === 'premium' ? 'Premium Active' : 'Upgrade for unlimited access'}
              </p>
            </div>
            {subscription?.plan !== 'premium' && (
              <a href="/pricing" className="px-4 py-2 bg-[#14b8a6] hover:bg-[#0f766e] text-white text-xs font-bold rounded-xl transition-colors cursor-pointer inline-flex items-center gap-2">
                <Zap className="w-4 h-4" /> Upgrade
              </a>
            )}
          </div>

          <FieldRow label="Billing Information" description="Manage your billing details">
            <button className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer">
              <CreditCard className="w-4 h-4" /> Manage Billing
            </button>
          </FieldRow>
          <FieldRow label="Payment Methods" description="Saved payment methods">
            <button className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer">
              <CreditCard className="w-4 h-4" /> View Methods
            </button>
          </FieldRow>
          <FieldRow label="Invoice History" description="Download past invoices">
            <button className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer">
              <FileText className="w-4 h-4" /> View Invoices
            </button>
          </FieldRow>
        </div>
      </SectionCard>

      {/* 8. API & Integrations */}
      <SectionCard icon={Key} title="API & Integrations" subtitle="API keys, webhooks, and connected apps">
        <div className="space-y-1">
          <FieldRow label="API Key" description="Use this key for API access">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-100">
                <code className="text-xs text-slate-600 font-mono max-w-[200px] truncate">
                  {settings.api.apiKey || 'No key generated'}
                </code>
                {settings.api.apiKey && (
                  <button onClick={() => { navigator.clipboard.writeText(settings.api.apiKey); showToast('API key copied.', 'success'); }}
                    className="text-slate-400 hover:text-[#14b8a6] transition-colors cursor-pointer">
                    <Copy className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button onClick={handleRegenerateApiKey} disabled={savingApi}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#14b8a6] bg-[#14b8a6]/5 hover:bg-[#14b8a6]/10 rounded-xl transition-colors cursor-pointer disabled:opacity-50">
                <RefreshCw className="w-3.5 h-3.5" /> Regenerate
              </button>
            </div>
          </FieldRow>

          <FieldRow label="Webhook URL" description="Receive calculation events via webhook">
            <TextInput value={settings.api.webhookUrl} onChange={v => update('api', 'webhookUrl', v)} placeholder="https://your-app.com/webhook" />
          </FieldRow>
          <div className="flex justify-end pt-2">
            <button onClick={() => saveSection('api', settings.api, setSavingApi)} disabled={savingApi}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#14b8a6] bg-[#14b8a6]/5 hover:bg-[#14b8a6]/10 rounded-xl transition-colors cursor-pointer disabled:opacity-50">
              <Save className="w-4 h-4" /> Save API Settings
            </button>
          </div>

          <div className="pt-3">
            <p className="text-sm font-semibold text-slate-800 mb-2">Connected Apps</p>
            <p className="text-xs text-slate-400">No connected applications. Use your API key to integrate with third-party services.</p>
          </div>
        </div>
      </SectionCard>

      {/* 9. Backup */}
      <SectionCard icon={Database} title="Backup" subtitle="Export, import, and automatic backups">
        <div className="space-y-1">
          <FieldRow label="Export Calculations" description="Download all your calculation history">
            <button onClick={handleExportData}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#14b8a6] bg-[#14b8a6]/5 hover:bg-[#14b8a6]/10 rounded-xl transition-colors cursor-pointer">
              <Download className="w-4 h-4" /> Export JSON
            </button>
          </FieldRow>
          <FieldRow label="Export History" description="Download as CSV spreadsheet">
            <a href="/api/export/csv" target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#14b8a6] bg-[#14b8a6]/5 hover:bg-[#14b8a6]/10 rounded-xl transition-colors cursor-pointer">
              <Download className="w-4 h-4" /> Export CSV
            </a>
          </FieldRow>
          <FieldRow label="Export Favorites" description="Download saved favorite calculators">
            <button onClick={handleExportData}
              className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#14b8a6] bg-[#14b8a6]/5 hover:bg-[#14b8a6]/10 rounded-xl transition-colors cursor-pointer">
              <Download className="w-4 h-4" /> Export Favorites
            </button>
          </FieldRow>
          <FieldRow label="Import Backup" description="Restore from a backup file">
            <button className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer">
              <Upload className="w-4 h-4" /> Import File
            </button>
          </FieldRow>
          <FieldRow label="Automatic Backup" description="Weekly automatic data backup">
            <ToggleSwitch enabled={settings.backup.autoBackup}
              onChange={v => { update('backup', 'autoBackup', v); saveSection('backup', { autoBackup: v }, setSavingBackup); }} />
          </FieldRow>
        </div>
      </SectionCard>

      {/* 10. Support */}
      <SectionCard icon={LifeBuoy} title="Support" subtitle="Help, documentation, and contact">
        <div className="space-y-1">
          {[
            { icon: Mail, label: 'Contact Support', desc: 'Get help from our team', href: '/contact' },
            { icon: Bug, label: 'Report a Bug', desc: 'Let us know about issues', href: '/contact' },
            { icon: Lightbulb, label: 'Request a Feature', desc: 'Suggest new functionality', href: '/contact' },
            { icon: HelpCircle, label: 'Help Center', desc: 'Browse documentation and FAQs', href: '/dashboard/help' },
            { icon: Eye, label: 'Privacy Policy', desc: 'How we handle your data', href: '/privacy' },
            { icon: FileText, label: 'Terms of Service', desc: 'Read our terms and conditions', href: '/privacy' },
          ].map((item, i) => (
            <a key={i} href={item.href} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-slate-50 transition-colors group">
              <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center group-hover:bg-[#14b8a6]/10 transition-colors">
                <item.icon className="w-4 h-4 text-slate-500 group-hover:text-[#14b8a6] transition-colors" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-800">{item.label}</p>
                <p className="text-xs text-slate-400">{item.desc}</p>
              </div>
              <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-[#14b8a6] transition-colors" />
            </a>
          ))}
        </div>
      </SectionCard>

      {/* 11. Danger Zone */}
      <div className="bg-white rounded-2xl border border-red-100 shadow-[0_2px_12px_rgba(0,0,0,0.03)] overflow-hidden">
        <button onClick={() => setActiveSection(activeSection === 'danger' ? null : 'danger')}
          className="w-full flex items-center gap-4 px-6 py-5 text-left hover:bg-red-50/30 transition-colors cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-[15px] font-bold text-red-700">Danger Zone</h3>
            <p className="text-xs text-red-400 mt-0.5">Irreversible and destructive actions</p>
          </div>
          <motion.div animate={{ rotate: activeSection === 'danger' ? 180 : 0 }} transition={{ duration: 0.2 }}>
            <ChevronDown className="w-5 h-5 text-red-300" />
          </motion.div>
        </button>
        <AnimatePresence>
          {activeSection === 'danger' && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }} className="overflow-hidden">
              <div className="px-6 pb-6 pt-1 border-t border-red-50 space-y-1">
                <FieldRow label="Delete All History" description="Permanently remove all calculation records">
                  <button onClick={() => handleDangerAction('delete-history', 'DELETE_MY_HISTORY', 'All history deleted.')}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors cursor-pointer">
                    <Trash2 className="w-4 h-4" /> Delete History
                  </button>
                </FieldRow>
                <FieldRow label="Remove Favorites" description="Remove all saved favorite calculators">
                  <button onClick={() => handleDangerAction('remove-favorites', 'REMOVE_ALL_FAVORITES', 'All favorites removed.')}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors cursor-pointer">
                    <Trash2 className="w-4 h-4" /> Remove Favorites
                  </button>
                </FieldRow>
                <FieldRow label="Reset Settings" description="Restore all settings to factory defaults">
                  <button onClick={() => handleDangerAction('reset-settings', 'RESET_ALL_SETTINGS', 'Settings reset to defaults.')}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors cursor-pointer">
                    <RotateCcw className="w-4 h-4" /> Reset Settings
                  </button>
                </FieldRow>
                <FieldRow label="Delete Account" description="Permanently delete your account and all data">
                  <button onClick={handleDeleteAccount}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors cursor-pointer">
                    <Trash2 className="w-4 h-4" /> Delete Account
                  </button>
                </FieldRow>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sticky Save Bar */}
      <AnimatePresence>
        {hasChanges && (
          <motion.div initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-3 bg-[var(--surface-2)] border-t border-[var(--border)]">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-[var(--warning)] animate-pulse" />
              <span className="text-xs font-[var(--font-lcd)] text-[var(--text)] uppercase">UNSAVED CHANGES</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => { setSettings(JSON.parse(JSON.stringify(original))); }}
                className="calc-key px-3 py-1.5 text-[10px] font-[var(--font-lcd)]">
                DISCARD
              </button>
              <button onClick={saveAll} disabled={savingAll}
                className="calc-key calc-key-accent px-4 py-1.5 text-[10px] font-[var(--font-lcd)] disabled:opacity-40">
                <Save className="w-3 h-3 mr-1 inline" /> {savingAll ? 'SAVING...' : 'SAVE ALL'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
