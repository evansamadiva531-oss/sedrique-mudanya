/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Briefcase, 
  LayoutDashboard, 
  LogOut, 
  Users, 
  Search, 
  Bell, 
  Menu,
  ChevronRight,
  Sparkles
} from "lucide-react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, signInWithGoogle, logout } from "./lib/firebase";
import Feed from "./components/Feed";
import JobBoard from "./components/JobBoard";
import Profile from "./components/Profile";
import AIAssistant from "./components/AIAssistant";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [user, loading] = useAuthState(auth);
  const [activeTab, setActiveTab] = useState<"feed" | "jobs" | "profile">("feed");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-zinc-50 relative">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bento-card p-10 flex flex-col items-center text-center"
        >
          <div className="w-16 h-16 bg-brand rounded-2xl flex items-center justify-center mb-8 shadow-lg shadow-brand/20">
            <Users className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 mb-2">SYNC.</h1>
          <p className="text-zinc-500 mb-8 text-sm leading-relaxed">
            The exclusive hub for industry professionals to sync, share, and scale.
          </p>
          <button
            onClick={signInWithGoogle}
            className="w-full bg-zinc-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-zinc-800 transition-all transition-transform active:scale-[0.98]"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-4 h-4 bg-white rounded-full p-0.5" />
            Continue with Google
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans">
      {/* Global Navigation */}
      <nav className="h-16 px-8 border-b border-zinc-200 bg-white flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-12">
          <div className="text-xl font-black tracking-tighter text-brand">SYNC.</div>
          <div className="hidden md:flex gap-8 text-sm font-bold text-zinc-400">
            <button 
              onClick={() => setActiveTab("feed")}
              className={`pb-5 pt-5 transition-colors cursor-pointer border-b-2 ${activeTab === 'feed' ? 'text-zinc-900 border-brand' : 'border-transparent hover:text-zinc-900'}`}
            >
              Dashboard
            </button>
            <button 
              onClick={() => setActiveTab("jobs")}
              className={`pb-5 pt-5 transition-colors cursor-pointer border-b-2 ${activeTab === 'jobs' ? 'text-zinc-900 border-brand' : 'border-transparent hover:text-zinc-900'}`}
            >
              Opportunities
            </button>
            <button 
              onClick={() => setActiveTab("profile")}
              className={`pb-5 pt-5 transition-colors cursor-pointer border-b-2 ${activeTab === 'profile' ? 'text-zinc-900 border-brand' : 'border-transparent hover:text-zinc-900'}`}
            >
              Profile
            </button>
            <span className="pb-5 pt-5 hover:text-zinc-900 cursor-pointer transition-colors">Growth</span>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input 
              type="text" 
              placeholder="Search roles or peers..." 
              className="bg-zinc-100 border-none rounded-full py-2 pl-9 pr-4 text-xs w-56 focus:ring-2 focus:ring-brand transition-all outline-none"
            />
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-zinc-900">{user.displayName}</div>
              <div className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider leading-none">Senior Expert</div>
            </div>
            <button onClick={() => setActiveTab("profile")}>
              <img 
                src={user.photoURL || ""} 
                className="w-8 h-8 rounded-xl bg-brand-light border border-brand/10 hover:ring-2 hover:ring-brand transition-all" 
                alt="avatar" 
              />
            </button>
            <button onClick={logout} className="p-2 text-zinc-400 hover:text-red-500 transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Layout Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8">
        <AnimatePresence mode="wait">
          {activeTab === "feed" ? (
            <motion.div
              key="feed"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-4 gap-6"
            >
              {/* Left Column (User / Network) */}
              <div className="lg:col-span-1 space-y-6">
                <button 
                   onClick={() => setActiveTab("profile")}
                   className="w-full text-left"
                >
                  <div className="bento-card p-6 flex flex-col justify-between h-48 hover:border-brand/40 transition-colors">
                    <div className="flex items-center gap-4">
                      <img src={user.photoURL || ""} className="w-12 h-12 rounded-2xl bg-zinc-900 object-cover" alt="" />
                      <div>
                        <div className="font-bold text-sm text-zinc-900 leading-tight">{user.displayName}</div>
                        <div className="text-xs text-zinc-400 mt-0.5">Software Architect</div>
                      </div>
                    </div>
                    <div className="mt-auto">
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
                        Available for collab
                      </span>
                    </div>
                  </div>
                </button>
                
                <div className="bento-card p-6">
                  <h3 className="font-bold text-sm mb-6 flex items-center justify-between uppercase tracking-widest text-zinc-400">
                    Suggested Peers
                    <Users className="w-3.5 h-3.5 text-zinc-300" />
                  </h3>
                  <div className="space-y-4">
                    <PeerItem name="Sarah Jenkins" role="Director at Vercel" color="bg-indigo-50 text-indigo-600" initials="SJ" />
                    <PeerItem name="Marcus V." role="Staff SRE at Netflix" color="bg-blue-50 text-blue-600" initials="MV" />
                    <PeerItem name="Kevin Du" role="Founder at DevFlow" color="bg-purple-50 text-purple-600" initials="KD" />
                  </div>
                  <button className="w-full mt-8 text-xs text-zinc-500 font-bold text-center border border-zinc-100 py-3 rounded-2xl hover:bg-zinc-50 transition-colors">
                    View Network
                  </button>
                </div>
              </div>

              {/* Middle Column (Feed) */}
              <div className="lg:col-span-2">
                <Feed />
              </div>

              {/* Right Column (Assistant) */}
              <div className="lg:col-span-1 h-fit sticky top-24">
                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-xl flex flex-col min-h-[500px]">
                  <div className="flex items-center gap-2 mb-8">
                    <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-white font-bold tracking-tight">AI Assistant</h3>
                  </div>
                  <div className="flex-1 space-y-4 overflow-y-auto pr-2 scrollbar-none">
                    <div className="bg-zinc-800 rounded-2xl p-4">
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        I found 3 roles matching your background. Would you like me to tailor your pitch for the <strong>Principal Engineer</strong> opening at Vercel?
                      </p>
                    </div>
                    <div className="bg-zinc-800 rounded-2xl p-4 border-l-2 border-brand">
                      <p className="text-xs text-zinc-300 leading-relaxed">
                        Sarah Jenkins is discussing architecture in your feed. Based on your profile, I recommend joining the thread.
                      </p>
                    </div>
                    {/* The Assistant component can handle the interactive part, but we style the container here */}
                  </div>
                  <div className="mt-8">
                    <AIAssistant embedded={true} />
                  </div>
                </div>
              </div>
            </motion.div>
          ) : activeTab === "jobs" ? (
            <motion.div
              key="jobs"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <JobBoard />
            </motion.div>
          ) : (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Profile userId={user.uid} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function PeerItem({ name, role, color, initials }: { name: string; role: string; color: string; initials: string }) {
  return (
    <div className="flex items-center gap-3 p-1 hover:bg-zinc-50 rounded-xl cursor-pointer group transition-colors">
      <div className={`w-9 h-9 rounded-full ${color} flex items-center justify-center font-bold text-xs`}>{initials}</div>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-bold text-zinc-900 truncate group-hover:text-brand transition-colors">{name}</div>
        <div className="text-[10px] text-zinc-400 font-medium truncate">{role}</div>
      </div>
    </div>
  );
}


function NavItem({ 
  icon, 
  label, 
  active, 
  onClick 
}: { 
  icon: React.ReactNode; 
  label: string; 
  active: boolean; 
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all group ${
        active 
          ? "bg-brand text-white shadow-xl shadow-brand/10" 
          : "text-gray-500 hover:bg-gray-50 hover:text-brand"
      }`}
    >
      <div className="flex items-center gap-3">
        {icon}
        <span className="font-medium text-sm">{label}</span>
      </div>
      {active && <ChevronRight className="w-4 h-4 text-white/50" />}
    </button>
  );
}
