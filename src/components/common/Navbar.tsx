import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  Menu, 
  X, 
  Ticket, 
  Calendar, 
  LayoutDashboard, 
  Sparkles, 
  ShieldCheck, 
  User, 
  LogOut, 
  Bell, 
  Info, 
  PhoneCall, 
  ChevronDown 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getUserNotifications, markNotificationAsRead } from '../../firebase/services';
import { AppNotification } from '../../types';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string, extraData?: any) => void;
  onOpenSetupGuide: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, onOpenSetupGuide }) => {
  const { currentUser, userProfile, isAdmin, logout, openAuthModal } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  useEffect(() => {
    if (currentUser) {
      getUserNotifications(currentUser.uid).then(setNotifications);
    } else {
      setNotifications([]);
    }
  }, [currentUser, currentView]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNav = (view: string) => {
    onNavigate(view);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    setNotifDropdownOpen(false);
  };

  const handleNotifClick = async (notif: AppNotification) => {
    if (!notif.read) {
      await markNotificationAsRead(notif.id);
      setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, read: true } : n));
    }
    setNotifDropdownOpen(false);
    if (notif.link?.includes('tickets')) {
      handleNav('tickets');
    } else {
      handleNav('dashboard');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-xl border-b border-slate-800/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          onClick={() => handleNav('home')} 
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-600 to-rose-600 flex items-center justify-center shadow-lg shadow-amber-500/25 group-hover:scale-105 transition-transform duration-300">
            <Flame className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight text-white font-['Cabinet_Grotesk']">
                THEEM <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400">FLARE</span>
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-full">
                2026 FEST
              </span>
            </div>
            <p className="text-[10px] font-medium text-slate-400 tracking-wide">
              Theem College of Engineering
            </p>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          <button
            onClick={() => handleNav('home')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentView === 'home' ? 'text-amber-400 bg-amber-500/10' : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => handleNav('events')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentView === 'events' ? 'text-amber-400 bg-amber-500/10' : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            Events
          </button>
          <button
            onClick={() => handleNav('calendar')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
              currentView === 'calendar' ? 'text-amber-400 bg-amber-500/10' : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            Schedule
          </button>
          <button
            onClick={() => handleNav('tickets')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
              currentView === 'tickets' ? 'text-amber-400 bg-amber-500/10' : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            My Tickets
          </button>
          <button
            onClick={() => handleNav('dashboard')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
              currentView === 'dashboard' ? 'text-amber-400 bg-amber-500/10' : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Dashboard
          </button>

          {/* Admin link */}
          {isAdmin && (
            <button
              onClick={() => handleNav('admin')}
              className={`px-3 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 ${
                currentView === 'admin' 
                  ? 'text-rose-300 bg-rose-500/20 border border-rose-500/40 shadow-sm shadow-rose-500/10' 
                  : 'text-rose-400 hover:text-rose-300 hover:bg-rose-500/10'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-rose-400" />
              Admin Panel
            </button>
          )}

          <button
            onClick={() => handleNav('about')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentView === 'about' ? 'text-amber-400 bg-amber-500/10' : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            About
          </button>
          <button
            onClick={() => handleNav('contact')}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              currentView === 'contact' ? 'text-amber-400 bg-amber-500/10' : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
            }`}
          >
            Contact
          </button>
        </nav>

        {/* Right side Actions */}
        <div className="flex items-center gap-3">
          
          {/* Firebase Setup Guide Helper Button */}
          <button
            onClick={onOpenSetupGuide}
            title="Firebase Configuration Guide"
            className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 border border-slate-700/80 text-slate-300 hover:text-amber-300 hover:border-amber-500/50 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Setup Guide</span>
          </button>

          {/* Notifications button if logged in */}
          {currentUser && (
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="relative p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-800 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Popover */}
              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="p-3.5 border-b border-slate-800 flex items-center justify-between">
                    <span className="font-semibold text-sm text-white">Notifications</span>
                    <span className="text-xs text-amber-400 font-medium">
                      {unreadCount} new
                    </span>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/60">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-sm text-slate-400">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.id}
                          onClick={() => handleNotifClick(n)}
                          className={`p-3.5 hover:bg-slate-800/70 transition-colors cursor-pointer text-left ${
                            !n.read ? 'bg-slate-800/30' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-medium text-xs text-amber-300">{n.title}</span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* User Account / Auth Buttons */}
          {currentUser ? (
            <div className="relative">
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors"
              >
                {userProfile?.photoURL ? (
                  <img
                    src={userProfile.photoURL}
                    alt={userProfile.displayName}
                    className="w-7 h-7 rounded-lg object-cover ring-1 ring-amber-500/40"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-xs font-bold text-white">
                    {userProfile?.displayName ? userProfile.displayName.charAt(0).toUpperCase() : 'U'}
                  </div>
                )}
                <span className="hidden sm:inline-block text-xs font-semibold text-slate-200 max-w-[110px] truncate">
                  {userProfile?.displayName || currentUser.email?.split('@')[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-800">
                    <p className="text-xs font-bold text-white truncate">{userProfile?.displayName}</p>
                    <p className="text-[11px] text-slate-400 truncate">{currentUser.email}</p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        {userProfile?.role || 'student'}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {userProfile?.department?.split(' ')[0]}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleNav('profile')}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 flex items-center gap-2"
                  >
                    <User className="w-4 h-4 text-amber-400" />
                    My Profile
                  </button>
                  <button
                    onClick={() => handleNav('tickets')}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 flex items-center gap-2"
                  >
                    <Ticket className="w-4 h-4 text-orange-400" />
                    My Tickets
                  </button>
                  <button
                    onClick={() => handleNav('dashboard')}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 flex items-center gap-2"
                  >
                    <LayoutDashboard className="w-4 h-4 text-sky-400" />
                    Student Dashboard
                  </button>

                  {isAdmin && (
                    <button
                      onClick={() => handleNav('admin')}
                      className="w-full px-4 py-2.5 text-left text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 flex items-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4 text-rose-400" />
                      Admin Console
                    </button>
                  )}

                  <div className="border-t border-slate-800 my-1" />
                  <button
                    onClick={() => {
                      logout();
                      setUserDropdownOpen(false);
                      handleNav('home');
                    }}
                    className="w-full px-4 py-2 text-left text-xs font-medium text-rose-400 hover:bg-rose-950/30 flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => openAuthModal('login')}
                className="px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-200 hover:text-white hover:bg-slate-900 transition-colors"
              >
                Sign In
              </button>
              <button
                onClick={() => openAuthModal('signup')}
                className="px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-amber-500 via-orange-500 to-rose-600 text-white shadow-md shadow-orange-500/20 hover:opacity-95 active:scale-95 transition-all"
              >
                Register
              </button>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-900"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-800 bg-slate-950/95 backdrop-blur-2xl px-4 py-4 space-y-2">
          <button
            onClick={() => handleNav('home')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium ${
              currentView === 'home' ? 'bg-amber-500/15 text-amber-300 font-semibold' : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => handleNav('events')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium ${
              currentView === 'events' ? 'bg-amber-500/15 text-amber-300 font-semibold' : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            Events
          </button>
          <button
            onClick={() => handleNav('calendar')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium ${
              currentView === 'calendar' ? 'bg-amber-500/15 text-amber-300 font-semibold' : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            Festival Schedule
          </button>
          <button
            onClick={() => handleNav('tickets')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium ${
              currentView === 'tickets' ? 'bg-amber-500/15 text-amber-300 font-semibold' : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            My Tickets
          </button>
          <button
            onClick={() => handleNav('dashboard')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium ${
              currentView === 'dashboard' ? 'bg-amber-500/15 text-amber-300 font-semibold' : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            Dashboard
          </button>

          {isAdmin && (
            <button
              onClick={() => handleNav('admin')}
              className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/30 flex items-center gap-2`}
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Console & QR Scanner
            </button>
          )}

          <button
            onClick={() => handleNav('about')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium ${
              currentView === 'about' ? 'bg-amber-500/15 text-amber-300 font-semibold' : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            About College
          </button>
          <button
            onClick={() => handleNav('contact')}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium ${
              currentView === 'contact' ? 'bg-amber-500/15 text-amber-300 font-semibold' : 'text-slate-300 hover:bg-slate-900'
            }`}
          >
            Help & Contact
          </button>

          <div className="pt-2 border-t border-slate-800">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenSetupGuide();
              }}
              className="w-full flex items-center justify-center gap-2 py-2 text-xs font-semibold text-amber-400 bg-amber-500/10 rounded-xl"
            >
              <Sparkles className="w-4 h-4" />
              Firebase Setup Instructions
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
