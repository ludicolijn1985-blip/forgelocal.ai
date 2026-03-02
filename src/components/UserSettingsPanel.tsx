import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, User, Shield, Key, Bell, Palette, CreditCard,
  Check, ChevronRight, Camera, Mail, Lock, Eye, EyeOff,
  Smartphone, LogOut, Trash2, Download, Moon, Sun, Zap,
  ExternalLink, AlertTriangle, Copy
} from 'lucide-react';
import { UserProfile } from '../types';

interface UserSettingsPanelProps {
  user: UserProfile;
  onClose: () => void;
  onSignOut: () => void;
  showToast: (msg: string) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  hasApiKey: boolean;
  onOpenAiSettings: () => void;
}

type SettingsTab = 'profile' | 'security' | 'notifications' | 'appearance' | 'billing' | 'api' | 'danger';

const UserSettingsPanel: React.FC<UserSettingsPanelProps> = ({
  user, onClose, onSignOut, showToast, theme, onToggleTheme, hasApiKey, onOpenAiSettings
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [name, setName] = useState(user.name || '');
  const [email] = useState(user.email);
  const [showPassword, setShowPassword] = useState(false);
  const [notifications, setNotifications] = useState({
    email_builds: true,
    email_maintenance: true,
    email_marketing: false,
    push_builds: true,
    push_updates: true,
  });
  const [language, setLanguage] = useState('nl');
  const [saving, setSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Close on escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleSave = async () => {
    setSaving(true);
    // Simulate save
    await new Promise(r => setTimeout(r, 800));
    setSaving(false);
    showToast('✅ Settings saved successfully!');
  };

  const handleExportData = () => {
    const data = {
      profile: { name, email, plan: user.plan, createdAt: user.createdAt },
      apps_built: user.appsBuilt,
      exported_at: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'forgelocal-data-export.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('📦 Data exported!');
  };

  const tabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile', icon: <User size={16} /> },
    { id: 'security', label: 'Security', icon: <Shield size={16} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={16} /> },
    { id: 'appearance', label: 'Appearance', icon: <Palette size={16} /> },
    { id: 'api', label: 'AI & API Keys', icon: <Key size={16} /> },
    { id: 'billing', label: 'Billing', icon: <CreditCard size={16} /> },
    { id: 'danger', label: 'Danger Zone', icon: <AlertTriangle size={16} /> },
  ];

  const planLabels: Record<string, { label: string; color: string; bg: string }> = {
    free: { label: 'Free', color: 'text-gray-400', bg: 'bg-gray-500/10' },
    pro: { label: 'Pro', color: 'text-green-400', bg: 'bg-green-500/10' },
    agency: { label: 'Agency', color: 'text-purple-400', bg: 'bg-purple-500/10' },
  };

  const planInfo = planLabels[user.plan] || planLabels.free;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      
      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[85vh] glass-card rounded-2xl overflow-hidden flex flex-col md:flex-row"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full card-surface flex items-center justify-center text-sub hover:text-hero transition-all cursor-pointer z-10 hover:scale-110"
        >
          <X size={16} />
        </button>

        {/* Sidebar */}
        <div className="w-full md:w-56 border-b md:border-b-0 md:border-r border-soft p-4 md:p-5 shrink-0">
          {/* User info */}
          <div className="flex md:flex-col items-center md:items-start gap-3 mb-4 md:mb-6">
            <div className="relative group">
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white text-xl md:text-2xl font-bold shadow-lg shadow-green-500/20">
                {(user.name || user.email)[0].toUpperCase()}
              </div>
              <button className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-lg">
                <Camera size={10} />
              </button>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-hero truncate">{user.name || 'User'}</p>
              <p className="text-[11px] text-dim truncate">{user.email}</p>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold mt-1 ${planInfo.color} ${planInfo.bg}`}>
                <Zap size={8} /> {planInfo.label} Plan
              </span>
            </div>
          </div>

          {/* Tabs */}
          <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                    : 'text-sub hover:text-hero hover:bg-white/5'
                } ${tab.id === 'danger' ? 'md:mt-4' : ''}`}
              >
                {tab.icon}
                <span className="hidden md:inline">{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 p-5 md:p-6 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
            >
              {/* PROFILE TAB */}
              {activeTab === 'profile' && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-bold text-hero mb-1">Profile Settings</h3>
                    <p className="text-xs text-sub">Manage your personal information</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-medium text-sub uppercase tracking-wider mb-1.5 block">Display Name</label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl input-field focus:outline-none text-sm"
                        placeholder="Your name"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-medium text-sub uppercase tracking-wider mb-1.5 block">Email</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="email"
                          value={email}
                          disabled
                          className="flex-1 px-4 py-3 rounded-xl input-field focus:outline-none text-sm opacity-60"
                        />
                        <div className="flex items-center gap-1 px-3 py-2 rounded-lg bg-green-500/10 text-green-400 text-[10px] font-semibold">
                          <Check size={10} /> Verified
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-sub uppercase tracking-wider mb-1.5 block">Language</label>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl input-field focus:outline-none text-sm cursor-pointer"
                      >
                        <option value="nl">🇳🇱 Nederlands</option>
                        <option value="en">🇬🇧 English</option>
                        <option value="de">🇩🇪 Deutsch</option>
                        <option value="fr">🇫🇷 Français</option>
                      </select>
                    </div>

                    <div className="pt-2">
                      <label className="text-xs font-medium text-sub uppercase tracking-wider mb-2 block">Account Info</label>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="p-3 rounded-xl card-surface">
                          <p className="text-[10px] text-dim">Member Since</p>
                          <p className="text-sm font-semibold text-hero">{new Date(user.createdAt).toLocaleDateString('nl-NL', { month: 'short', year: 'numeric' })}</p>
                        </div>
                        <div className="p-3 rounded-xl card-surface">
                          <p className="text-[10px] text-dim">Apps Built</p>
                          <p className="text-sm font-semibold text-hero">{user.appsBuilt}</p>
                        </div>
                        <div className="p-3 rounded-xl card-surface">
                          <p className="text-[10px] text-dim">User ID</p>
                          <div className="flex items-center gap-1">
                            <p className="text-[10px] font-mono text-sub truncate">{user.id.slice(0, 12)}...</p>
                            <button onClick={() => { navigator.clipboard.writeText(user.id); showToast('📋 Copied!'); }} className="text-dim hover:text-sub cursor-pointer">
                              <Copy size={10} />
                            </button>
                          </div>
                        </div>
                        <div className="p-3 rounded-xl card-surface">
                          <p className="text-[10px] text-dim">Plan</p>
                          <p className={`text-sm font-semibold ${planInfo.color}`}>{planInfo.label}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold text-sm cursor-pointer hover:shadow-lg hover:shadow-green-500/25 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                        <Zap size={16} />
                      </motion.div>
                    ) : <Check size={16} />}
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              )}

              {/* SECURITY TAB */}
              {activeTab === 'security' && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-bold text-hero mb-1">Security</h3>
                    <p className="text-xs text-sub">Manage your password and security settings</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-medium text-sub uppercase tracking-wider mb-1.5 block">Current Password</label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          className="w-full px-4 py-3 pr-12 rounded-xl input-field focus:outline-none text-sm"
                          placeholder="••••••••"
                        />
                        <button
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-dim hover:text-sub cursor-pointer"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-sub uppercase tracking-wider mb-1.5 block">New Password</label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 rounded-xl input-field focus:outline-none text-sm"
                        placeholder="••••••••"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-sub uppercase tracking-wider mb-1.5 block">Confirm New Password</label>
                      <input
                        type="password"
                        className="w-full px-4 py-3 rounded-xl input-field focus:outline-none text-sm"
                        placeholder="••••••••"
                      />
                    </div>

                    <button className="w-full py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold text-sm cursor-pointer hover:shadow-lg hover:shadow-green-500/25 transition-all flex items-center justify-center gap-2">
                      <Lock size={16} /> Update Password
                    </button>

                    <div className="border-t border-soft pt-4 mt-4">
                      <h4 className="text-sm font-semibold text-hero mb-3">Active Sessions</h4>
                      <div className="space-y-2">
                        {[
                          { device: 'Chrome on Windows', location: 'Amsterdam, NL', current: true },
                          { device: 'Safari on iPhone', location: 'Amsterdam, NL', current: false },
                        ].map((session, i) => (
                          <div key={i} className="flex items-center justify-between p-3 rounded-xl card-surface">
                            <div className="flex items-center gap-3">
                              <Smartphone size={16} className="text-sub" />
                              <div>
                                <p className="text-xs font-medium text-hero">{session.device}</p>
                                <p className="text-[10px] text-dim">{session.location}</p>
                              </div>
                            </div>
                            {session.current ? (
                              <span className="text-[10px] font-semibold text-green-400 bg-green-500/10 px-2 py-1 rounded-full">Current</span>
                            ) : (
                              <button className="text-[10px] font-medium text-red-400 hover:text-red-300 cursor-pointer">Revoke</button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* NOTIFICATIONS TAB */}
              {activeTab === 'notifications' && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-bold text-hero mb-1">Notifications</h3>
                    <p className="text-xs text-sub">Choose what notifications you receive</p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-sub uppercase tracking-wider">Email Notifications</h4>
                    {[
                      { key: 'email_builds' as const, label: 'Build Completions', desc: 'Get notified when your app build is complete' },
                      { key: 'email_maintenance' as const, label: 'Maintenance Suggestions', desc: 'Monthly AI suggestions for your apps' },
                      { key: 'email_marketing' as const, label: 'Product Updates', desc: 'New features and announcements' },
                    ].map(item => (
                      <div key={item.key} className="flex items-center justify-between p-4 rounded-xl card-surface">
                        <div className="flex items-center gap-3">
                          <Mail size={16} className="text-sub" />
                          <div>
                            <p className="text-sm font-medium text-hero">{item.label}</p>
                            <p className="text-[10px] text-dim">{item.desc}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key] }))}
                          className={`w-11 h-6 rounded-full transition-all cursor-pointer relative ${
                            notifications[item.key] ? 'bg-green-500' : 'bg-white/10'
                          }`}
                        >
                          <motion.div
                            animate={{ x: notifications[item.key] ? 20 : 2 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
                          />
                        </button>
                      </div>
                    ))}

                    <h4 className="text-xs font-semibold text-sub uppercase tracking-wider pt-3">Push Notifications</h4>
                    {[
                      { key: 'push_builds' as const, label: 'Build Status', desc: 'Real-time build progress updates' },
                      { key: 'push_updates' as const, label: 'App Updates', desc: 'When your apps need updating' },
                    ].map(item => (
                      <div key={item.key} className="flex items-center justify-between p-4 rounded-xl card-surface">
                        <div className="flex items-center gap-3">
                          <Bell size={16} className="text-sub" />
                          <div>
                            <p className="text-sm font-medium text-hero">{item.label}</p>
                            <p className="text-[10px] text-dim">{item.desc}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key] }))}
                          className={`w-11 h-6 rounded-full transition-all cursor-pointer relative ${
                            notifications[item.key] ? 'bg-green-500' : 'bg-white/10'
                          }`}
                        >
                          <motion.div
                            animate={{ x: notifications[item.key] ? 20 : 2 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
                          />
                        </button>
                      </div>
                    ))}
                  </div>

                  <button onClick={handleSave} className="w-full py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold text-sm cursor-pointer hover:shadow-lg hover:shadow-green-500/25 transition-all flex items-center justify-center gap-2">
                    <Check size={16} /> Save Preferences
                  </button>
                </div>
              )}

              {/* APPEARANCE TAB */}
              {activeTab === 'appearance' && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-bold text-hero mb-1">Appearance</h3>
                    <p className="text-xs text-sub">Customize how ForgeLocal looks</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-medium text-sub uppercase tracking-wider mb-3 block">Theme</label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={() => { if (theme === 'light') onToggleTheme(); }}
                          className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                            theme === 'dark' 
                              ? 'border-green-500/50 bg-green-500/5' 
                              : 'border-soft hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center gap-3 mb-3">
                            <Moon size={20} className={theme === 'dark' ? 'text-green-400' : 'text-sub'} />
                            <span className="text-sm font-semibold text-hero">Dark</span>
                            {theme === 'dark' && <Check size={14} className="text-green-400 ml-auto" />}
                          </div>
                          <div className="w-full h-16 rounded-lg bg-[#0a0a0f] border border-[#2a2a3d] flex items-center justify-center">
                            <div className="space-y-1">
                              <div className="w-16 h-1.5 rounded-full bg-[#2a2a3d]" />
                              <div className="w-10 h-1.5 rounded-full bg-[#22c55e]/30" />
                            </div>
                          </div>
                        </button>
                        <button
                          onClick={() => { if (theme === 'dark') onToggleTheme(); }}
                          className={`p-4 rounded-xl border-2 transition-all cursor-pointer ${
                            theme === 'light' 
                              ? 'border-green-500/50 bg-green-500/5' 
                              : 'border-soft hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center gap-3 mb-3">
                            <Sun size={20} className={theme === 'light' ? 'text-green-400' : 'text-sub'} />
                            <span className="text-sm font-semibold text-hero">Light</span>
                            {theme === 'light' && <Check size={14} className="text-green-400 ml-auto" />}
                          </div>
                          <div className="w-full h-16 rounded-lg bg-[#f8f9fc] border border-[#e2e8f0] flex items-center justify-center">
                            <div className="space-y-1">
                              <div className="w-16 h-1.5 rounded-full bg-[#e2e8f0]" />
                              <div className="w-10 h-1.5 rounded-full bg-[#22c55e]/30" />
                            </div>
                          </div>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-sub uppercase tracking-wider mb-3 block">Interface Language</label>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { code: 'nl', flag: '🇳🇱', label: 'Nederlands' },
                          { code: 'en', flag: '🇬🇧', label: 'English' },
                        ].map(lang => (
                          <button
                            key={lang.code}
                            onClick={() => setLanguage(lang.code)}
                            className={`flex items-center gap-3 p-3 rounded-xl border-2 transition-all cursor-pointer ${
                              language === lang.code
                                ? 'border-green-500/50 bg-green-500/5'
                                : 'border-soft hover:border-white/20'
                            }`}
                          >
                            <span className="text-xl">{lang.flag}</span>
                            <span className="text-sm font-medium text-hero">{lang.label}</span>
                            {language === lang.code && <Check size={14} className="text-green-400 ml-auto" />}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-sub uppercase tracking-wider mb-3 block">Default Build Preview</label>
                      <div className="grid grid-cols-2 gap-3">
                        {[
                          { id: 'android', label: 'Android', emoji: '🤖' },
                          { id: 'ios', label: 'iOS', emoji: '🍎' },
                        ].map(device => (
                          <button
                            key={device.id}
                            className="flex items-center gap-3 p-3 rounded-xl border-2 border-soft hover:border-white/20 transition-all cursor-pointer"
                          >
                            <span className="text-xl">{device.emoji}</span>
                            <span className="text-sm font-medium text-hero">{device.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* API KEYS TAB */}
              {activeTab === 'api' && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-bold text-hero mb-1">AI & API Keys</h3>
                    <p className="text-xs text-sub">Connect your AI provider for real code generation</p>
                  </div>

                  <div className={`p-5 rounded-2xl border-2 ${
                    hasApiKey
                      ? 'bg-green-500/5 border-green-500/30'
                      : 'bg-amber-500/5 border-amber-500/30'
                  }`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                          hasApiKey ? 'bg-green-500/20' : 'bg-amber-500/20'
                        }`}>
                          {hasApiKey ? '🤖' : '⚡'}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-hero">
                            {hasApiKey ? 'AI Connected' : 'No AI Connected'}
                          </p>
                          <p className="text-[11px] text-sub">
                            {hasApiKey ? 'Real AI code generation is active' : 'Connect to generate real Flutter code'}
                          </p>
                        </div>
                      </div>
                      <div className={`w-3 h-3 rounded-full ${hasApiKey ? 'bg-green-400 animate-pulse' : 'bg-amber-400'}`} />
                    </div>

                    <button
                      onClick={() => { onClose(); setTimeout(onOpenAiSettings, 100); }}
                      className={`w-full py-3 rounded-xl font-semibold text-sm cursor-pointer transition-all flex items-center justify-center gap-2 ${
                        hasApiKey
                          ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/20'
                          : 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:shadow-lg hover:shadow-amber-500/25'
                      }`}
                    >
                      <Key size={16} />
                      {hasApiKey ? 'Manage AI Settings' : 'Connect AI Provider'}
                      <ChevronRight size={14} />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-sub uppercase tracking-wider">Supported Providers</h4>
                    {[
                      { name: 'Groq', emoji: '⚡', desc: 'Free, ultra-fast (recommended)', speed: '750 tok/s' },
                      { name: 'OpenAI', emoji: '🧠', desc: 'GPT-4o, most capable', speed: '~100 tok/s' },
                      { name: 'Anthropic', emoji: '🎭', desc: 'Claude 3.5 Sonnet', speed: '~80 tok/s' },
                      { name: 'xAI', emoji: '🚀', desc: 'Grok-2, fast & smart', speed: '~200 tok/s' },
                    ].map(provider => (
                      <div key={provider.name} className="flex items-center justify-between p-3 rounded-xl card-surface">
                        <div className="flex items-center gap-3">
                          <span className="text-lg">{provider.emoji}</span>
                          <div>
                            <p className="text-sm font-medium text-hero">{provider.name}</p>
                            <p className="text-[10px] text-dim">{provider.desc}</p>
                          </div>
                        </div>
                        <span className="text-[10px] text-sub font-mono">{provider.speed}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* BILLING TAB */}
              {activeTab === 'billing' && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-bold text-hero mb-1">Billing & Subscription</h3>
                    <p className="text-xs text-sub">Manage your plan and billing</p>
                  </div>

                  <div className="p-5 rounded-2xl card-surface">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-sm font-bold text-hero">Current Plan</p>
                        <p className={`text-lg font-black ${planInfo.color}`}>{planInfo.label}</p>
                      </div>
                      <span className={`px-3 py-1.5 rounded-xl text-xs font-bold ${planInfo.color} ${planInfo.bg}`}>
                        Active
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 mb-4">
                      <div className="p-3 rounded-xl bg-white/[0.03] text-center">
                        <p className="text-lg font-bold text-hero">{user.plan === 'free' ? '1' : '∞'}</p>
                        <p className="text-[10px] text-dim">Apps/month</p>
                      </div>
                      <div className="p-3 rounded-xl bg-white/[0.03] text-center">
                        <p className="text-lg font-bold text-hero">{user.plan === 'free' ? '—' : '✓'}</p>
                        <p className="text-[10px] text-dim">No watermark</p>
                      </div>
                      <div className="p-3 rounded-xl bg-white/[0.03] text-center">
                        <p className="text-lg font-bold text-hero">{user.plan === 'agency' ? '10' : '1'}</p>
                        <p className="text-[10px] text-dim">Team seats</p>
                      </div>
                    </div>
                    {user.plan === 'free' && (
                      <button className="w-full py-3 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold text-sm cursor-pointer hover:shadow-lg hover:shadow-green-500/25 transition-all flex items-center justify-center gap-2">
                        <Zap size={16} /> Upgrade to Pro — €49/month
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-sub uppercase tracking-wider">Quick Links</h4>
                    {[
                      { label: 'View Invoices', icon: <CreditCard size={14} /> },
                      { label: 'Update Payment Method', icon: <CreditCard size={14} /> },
                      { label: 'Download All Invoices', icon: <Download size={14} /> },
                    ].map((link, i) => (
                      <button key={i} className="w-full flex items-center justify-between p-3 rounded-xl card-surface cursor-pointer hover:scale-[1.01] transition-all">
                        <div className="flex items-center gap-3">
                          <span className="text-sub">{link.icon}</span>
                          <span className="text-sm font-medium text-hero">{link.label}</span>
                        </div>
                        <ExternalLink size={12} className="text-dim" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* DANGER ZONE */}
              {activeTab === 'danger' && (
                <div className="space-y-5">
                  <div>
                    <h3 className="text-lg font-bold text-red-400 mb-1">Danger Zone</h3>
                    <p className="text-xs text-sub">Irreversible actions — be careful!</p>
                  </div>

                  <div className="space-y-3">
                    <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-hero">Export All Data</p>
                          <p className="text-[11px] text-sub">Download all your data as JSON</p>
                        </div>
                        <button
                          onClick={handleExportData}
                          className="px-4 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold cursor-pointer hover:bg-amber-500/20 transition-all flex items-center gap-2"
                        >
                          <Download size={12} /> Export
                        </button>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-red-500/20 bg-red-500/5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-hero">Sign Out Everywhere</p>
                          <p className="text-[11px] text-sub">Sign out from all devices</p>
                        </div>
                        <button
                          onClick={() => { onSignOut(); onClose(); }}
                          className="px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold cursor-pointer hover:bg-red-500/20 transition-all flex items-center gap-2"
                        >
                          <LogOut size={12} /> Sign Out All
                        </button>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-red-400">Delete Account</p>
                          <p className="text-[11px] text-sub">Permanently delete your account and all data</p>
                        </div>
                        <button
                          onClick={() => setShowDeleteConfirm(true)}
                          className="px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold cursor-pointer hover:bg-red-500/20 transition-all flex items-center gap-2"
                        >
                          <Trash2 size={12} /> Delete
                        </button>
                      </div>

                      <AnimatePresence>
                        {showDeleteConfirm && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/20"
                          >
                            <p className="text-xs text-red-400 font-semibold mb-2">⚠️ Are you sure? This cannot be undone.</p>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => { showToast('Account deletion is disabled in demo'); setShowDeleteConfirm(false); }}
                                className="px-4 py-2 rounded-lg bg-red-500 text-white text-xs font-semibold cursor-pointer hover:bg-red-600 transition-all"
                              >
                                Yes, Delete Everything
                              </button>
                              <button
                                onClick={() => setShowDeleteConfirm(false)}
                                className="px-4 py-2 rounded-lg card-surface text-sub text-xs font-medium cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default UserSettingsPanel;
