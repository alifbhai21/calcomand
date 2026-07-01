import React, { useState, useEffect } from 'react';

import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  User, 
  Mail, 
  Calendar, 
  Calculator, 
  Shield, 
  Clock, 
  Save, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface ProfileViewProps {
  onBack: () => void;
}

interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  memberSince: string;
  lastLogin: string;
  totalCalculations: number;
}

export default function ProfileView({ onBack }: ProfileViewProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchProfileData = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/user/dashboard-overview');
      if (!res.ok) throw new Error('Failed to fetch profile details');
      const data = await res.json();
      if (data.success && data.data) {
        const overview = data.data;
        const info = overview.profileInfo;
        
        // Split name for edit inputs if backend doesn't provide them separately
        const nameParts = info.name ? info.name.split(/\s+/) : ['', ''];
        
        setProfile({
          firstName: nameParts[0] || '',
          lastName: nameParts.slice(1).join(' ') || '',
          email: info.email,
          role: info.lastLogin ? 'Premium Member' : 'Member', // role representation
          memberSince: info.memberSince,
          lastLogin: info.lastLogin || info.memberSince,
          totalCalculations: overview.totalCalculations
        });
        
        setFirstName(nameParts[0] || '');
        setLastName(nameParts.slice(1).join(' ') || '');
        setEmail(info.email);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to sync profile statistics with server.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ firstName, lastName, email })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || 'Failed to update profile');
      }

      setSuccessMsg('Profile updated successfully.');
      
      // Update session storage user details to sync header name
      const sessionUser = JSON.parse(sessionStorage.getItem('authorizedUser') || '{}');
      const updatedUser = {
        ...sessionUser,
        firstName,
        lastName,
        fullName: `${firstName} ${lastName}`.trim(),
        email
      };
      sessionStorage.setItem('authorizedUser', JSON.stringify(updatedUser));
      
      // Update local state
      if (profile) {
        setProfile({
          ...profile,
          firstName,
          lastName,
          email
        });
      }

      // Trigger standard local storage change event to notify other components (e.g. Header)
      window.dispatchEvent(new Event('storage'));
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'An error occurred while saving profile changes.');
    } finally {
      setIsSaving(false);
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="w-full space-y-8 select-none">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-slate-50 border border-slate-100 p-8 rounded-3xl">
        <div className="space-y-2">
          <button
            onClick={onBack}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#14B8A6] duration-150 uppercase tracking-wider font-mono cursor-pointer mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            <User className="w-8 h-8 text-[#14B8A6]" />
            <span>Profile Settings</span>
          </h1>
          <p className="text-xs text-slate-500 font-semibold max-w-xl">
            Manage your credentials, view join details, and check your overall platform metrics statistics.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="h-64 bg-white border border-slate-100 rounded-[24px] animate-pulse flex items-center justify-center">
          <span className="text-xs font-mono font-bold text-slate-400">Loading Profile Data...</span>
        </div>
      ) : errorMsg && !profile ? (
        <div className="bg-white border border-slate-200 rounded-[24px] p-8 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700">Synchronization Error</h3>
          <p className="text-xs text-slate-400 font-semibold">{errorMsg}</p>
          <button
            onClick={fetchProfileData}
            className="px-4 py-2 bg-[#14B8A6] hover:bg-tealHover text-white text-xs font-bold uppercase tracking-wider font-mono rounded-xl cursor-pointer duration-200"
          >
            Retry Sync
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Stats Summary Panel */}
          <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-[24px] p-6 sm:p-8 space-y-6 shadow-sm">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest font-mono border-b border-slate-100 pb-3">
              Profile Summary
            </h3>

            <div className="space-y-4">
              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50/50 border border-slate-100">
                <div className="h-10 w-10 bg-[#14B8A6]/10 text-[#14B8A6] rounded-xl flex items-center justify-center">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase font-mono">Full Name</p>
                  <p className="text-xs font-bold text-slate-800">{profile?.firstName} {profile?.lastName}</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50/50 border border-slate-100">
                <div className="h-10 w-10 bg-[#14B8A6]/10 text-[#14B8A6] rounded-xl flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase font-mono">Email Address</p>
                  <p className="text-xs font-bold text-slate-800 truncate max-w-[200px]">{profile?.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50/50 border border-slate-100">
                <div className="h-10 w-10 bg-[#14B8A6]/10 text-[#14B8A6] rounded-xl flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase font-mono">Join Date</p>
                  <p className="text-xs font-bold text-slate-800">{formatDate(profile?.memberSince || '')}</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50/50 border border-slate-100">
                <div className="h-10 w-10 bg-[#14B8A6]/10 text-[#14B8A6] rounded-xl flex items-center justify-center">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase font-mono">Total Calculations</p>
                  <p className="text-xs font-extrabold text-[#14B8A6] font-mono">{profile?.totalCalculations} Runs</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50/50 border border-slate-100">
                <div className="h-10 w-10 bg-[#14B8A6]/10 text-[#14B8A6] rounded-xl flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase font-mono">Last Login</p>
                  <p className="text-xs font-bold text-slate-800">{formatDate(profile?.lastLogin || '')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Edit Details Panel */}
          <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-[24px] p-6 sm:p-8 space-y-6 shadow-sm">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-widest font-mono border-b border-slate-100 pb-3">
              Modify Profile Details
            </h3>

            {successMsg && (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-100 flex items-start gap-3 text-xs text-emerald-800 font-medium">
                <CheckCircle className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-100 flex items-start gap-3 text-xs text-rose-700 font-medium">
                <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleUpdate} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="firstName" class="text-xs font-bold text-slate-600 uppercase tracking-wide block">First Name</label>
                  <input
                    type="text"
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs font-semibold text-slate-800 px-4 py-3 rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="lastName" class="text-xs font-bold text-slate-600 uppercase tracking-wide block">Last Name</label>
                  <input
                    type="text"
                    id="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs font-semibold text-slate-800 px-4 py-3 rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="email" class="text-xs font-bold text-slate-600 uppercase tracking-wide block">Email Address</label>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-slate-50 hover:bg-slate-100/50 focus:bg-white text-xs font-semibold text-slate-800 px-4 py-3 rounded-xl border border-slate-200 focus:border-[#14B8A6] outline-none transition-all"
                />
              </div>

              <div className="flex justify-end pt-3 border-t border-slate-50">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-3 bg-[#14B8A6] hover:bg-tealHover text-white text-xs font-bold uppercase tracking-wider font-mono rounded-xl cursor-pointer duration-200 inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed select-none"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Saving Changes...' : 'Save Settings'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
