/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { 
  ChevronRight, 
  Shield, 
  Activity, 
  Cpu, 
  Zap, 
  ArrowRight, 
  Menu, 
  X,
  Globe,
  Lock,
  Terminal,
  Calendar,
  MessageSquare,
  User,
  LogOut,
  Send,
  CheckCircle2,
  Clock,
  AlertCircle
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Firebase Imports
import { auth, db } from "./lib/firebase";
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  signOut,
  User as FirebaseUser
} from "firebase/auth";
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp, 
  doc, 
  setDoc, 
  getDoc,
  where,
  Timestamp
} from "firebase/firestore";
import { format } from "date-fns";

// --- Utilities ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

gsap.registerPlugin(ScrollTrigger);

// --- Types ---
interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: 'client' | 'admin';
  createdAt: any;
}

interface Booking {
  id: string;
  userId: string;
  service: string;
  date: any;
  status: 'pending' | 'confirmed' | 'cancelled';
  notes?: string;
  createdAt: any;
}

interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: any;
}

// --- Components ---

const Navbar = ({ user, onLogin, onLogout }: { user: FirebaseUser | null, onLogin: () => void, onLogout: () => void }) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav 
      className={cn(
        "fixed top-8 left-1/2 -translate-x-1/2 z-[1000] w-[90%] max-w-6xl h-14 rounded-full transition-all duration-500 flex items-center justify-between px-6 border",
        scrolled 
          ? "bg-obsidian/80 backdrop-blur-xl border-border py-2" 
          : "bg-transparent border-transparent py-4"
      )}
    >
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-champagne animate-pulse" />
        <span className="font-bold tracking-tighter text-lg uppercase">Monolite</span>
      </div>

      <div className="hidden md:flex items-center gap-8 text-[11px] uppercase tracking-[0.2em] font-medium text-ivory/60">
        <a href="#services" className="hover:text-champagne transition-colors">Services</a>
        <a href="#bookings" className="hover:text-champagne transition-colors">Bookings</a>
        <a href="#chat" className="hover:text-champagne transition-colors">Consult</a>
      </div>

      <div className="flex items-center gap-4">
        {user ? (
          <div className="flex items-center gap-3">
            <img src={user.photoURL || ""} alt="Profile" className="w-8 h-8 rounded-full border border-border" />
            <button 
              onClick={onLogout}
              className="p-2 rounded-full hover:bg-white/5 transition-colors text-ivory/60 hover:text-ivory"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button 
            onClick={onLogin}
            className="btn-magnetic group px-5 py-2 rounded-full bg-champagne text-obsidian text-[10px] uppercase font-bold tracking-widest overflow-hidden"
          >
            <span className="relative z-10">Open Account</span>
            <div className="btn-magnetic-inner bg-ivory" />
          </button>
        )}
      </div>
    </nav>
  );
};

const Hero = ({ onAction }: { onAction: () => void }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".hero-reveal", {
        y: 60,
        opacity: 0,
        duration: 1.2,
        stagger: 0.1,
        ease: "power4.out",
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <section 
      ref={containerRef}
      className="relative h-screen w-full flex items-center justify-center px-8 md:px-24 overflow-hidden"
    >
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2069&auto=format&fit=crop" 
          alt="Modern Office" 
          className="w-full h-full object-cover opacity-40"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/20 via-obsidian to-obsidian" />
      </div>

      <div className="relative z-10 text-center max-w-4xl">
        <div className="hero-reveal flex items-center justify-center gap-3 mb-6">
          <div className="w-8 h-[1px] bg-champagne" />
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-champagne">Strategic Advisory</span>
          <div className="w-8 h-[1px] bg-champagne" />
        </div>
        
        <h1 className="hero-reveal text-5xl md:text-8xl font-bold tracking-tighter leading-[0.9] mb-4">
          Monolithic Strategy.
        </h1>
        <h2 className="hero-reveal font-serif italic text-4xl md:text-7xl leading-[0.8] text-champagne">
          Fluid Execution.
        </h2>

        <div className="hero-reveal mt-12 flex flex-col md:flex-row items-center justify-center gap-8">
          <button 
            onClick={onAction}
            className="btn-magnetic group px-10 py-5 rounded-full bg-ivory text-obsidian text-[12px] uppercase font-bold tracking-[0.2em] overflow-hidden"
          >
            <span className="relative z-10">Start Consultation</span>
            <div className="btn-magnetic-inner bg-champagne" />
          </button>
          <p className="text-ivory/40 text-sm max-w-[280px] leading-relaxed text-left hidden md:block">
            Bespoke consulting for the modern enterprise. We build the foundations for your exponential growth.
          </p>
        </div>
      </div>
    </section>
  );
};

const BookingSystem = ({ user }: { user: FirebaseUser | null }) => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedService, setSelectedService] = useState("Strategic Audit");

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, "bookings"), 
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const b = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
      setBookings(b);
    });
    return () => unsubscribe();
  }, [user]);

  const handleBook = async () => {
    if (!user) return alert("Please sign in to book a session.");
    setLoading(true);
    try {
      await addDoc(collection(db, "bookings"), {
        userId: user.uid,
        service: selectedService,
        date: Timestamp.fromDate(new Date(Date.now() + 86400000 * 7)), // 1 week from now
        status: 'pending',
        createdAt: serverTimestamp()
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="bookings" className="py-24 px-8 md:px-24 bg-obsidian border-t border-border">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16">
        <div>
          <h3 className="text-3xl font-bold tracking-tight mb-8">Reserve your session</h3>
          <div className="space-y-4">
            {["Strategic Audit", "Market Expansion", "Operational Scaling"].map(service => (
              <button 
                key={service}
                onClick={() => setSelectedService(service)}
                className={cn(
                  "w-full p-6 rounded-3xl border transition-all duration-300 flex items-center justify-between group",
                  selectedService === service 
                    ? "bg-champagne border-champagne text-obsidian" 
                    : "bg-glass border-border text-ivory/60 hover:border-ivory/30"
                )}
              >
                <span className="font-bold tracking-tight">{service}</span>
                <Calendar className={cn("w-5 h-5", selectedService === service ? "text-obsidian" : "text-ivory/20")} />
              </button>
            ))}
          </div>
          <button 
            onClick={handleBook}
            disabled={loading}
            className="mt-8 w-full py-5 rounded-full bg-ivory text-obsidian font-bold uppercase tracking-widest hover:bg-champagne transition-colors disabled:opacity-50"
          >
            {loading ? "Processing..." : "Confirm Booking"}
          </button>
        </div>

        <div className="bg-glass border border-border rounded-[3rem] p-8 overflow-hidden flex flex-col h-[500px]">
          <div className="flex items-center justify-between mb-8">
            <h4 className="font-bold tracking-tight">Active Protocols</h4>
            <div className="px-3 py-1 rounded-full bg-white/5 border border-border text-[10px] uppercase tracking-widest text-ivory/40">
              {bookings.length} Total
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {bookings.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-ivory/20 space-y-4">
                <Clock className="w-12 h-12" />
                <p className="text-sm font-mono uppercase tracking-widest">No active bookings</p>
              </div>
            ) : (
              bookings.map(b => (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  key={b.id} 
                  className="p-6 bg-white/5 border border-border rounded-2xl flex items-center justify-between group hover:border-champagne/30 transition-colors"
                >
                  <div>
                    <p className="font-bold text-sm mb-1">{b.service}</p>
                    <p className="text-[10px] text-ivory/40 font-mono uppercase">
                      {b.date?.toDate ? format(b.date.toDate(), "MMM dd, yyyy • HH:mm") : "Processing..."}
                    </p>
                  </div>
                  <div className={cn(
                    "px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest",
                    b.status === 'confirmed' ? "bg-green-500/10 text-green-500" : "bg-amber-500/10 text-amber-500"
                  )}>
                    {b.status}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const ChatSystem = ({ user }: { user: FirebaseUser | null }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(collection(db, "chats", "global", "messages"), orderBy("timestamp", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const m = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
      setMessages(m);
      setTimeout(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }), 100);
    });
    return () => unsubscribe();
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !input.trim()) return;
    const text = input.trim();
    setInput("");
    try {
      await addDoc(collection(db, "chats", "global", "messages"), {
        senderId: user.uid,
        text,
        timestamp: serverTimestamp()
      });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <section id="chat" className="py-24 px-8 md:px-24 bg-obsidian">
      <div className="max-w-4xl mx-auto bg-glass border border-border rounded-[3rem] overflow-hidden flex flex-col h-[600px] shadow-2xl">
        <div className="p-8 border-b border-border flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-2xl bg-champagne flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-obsidian" />
            </div>
            <div>
              <h4 className="font-bold tracking-tight">Direct Consultation</h4>
              <p className="text-[10px] text-ivory/40 uppercase tracking-widest">Secure Channel Active</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px] font-mono text-green-500 uppercase tracking-widest">Live</span>
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
          {messages.map(m => (
            <div key={m.id} className={cn("flex", m.senderId === user?.uid ? "justify-end" : "justify-start")}>
              <div className={cn(
                "max-w-[70%] p-4 rounded-2xl text-sm leading-relaxed",
                m.senderId === user?.uid 
                  ? "bg-champagne text-obsidian rounded-tr-none" 
                  : "bg-white/5 border border-border text-ivory rounded-tl-none"
              )}>
                {m.text}
                <div className={cn(
                  "mt-2 text-[9px] font-mono uppercase opacity-40",
                  m.senderId === user?.uid ? "text-obsidian" : "text-ivory"
                )}>
                  {m.timestamp?.toDate ? format(m.timestamp.toDate(), "HH:mm") : "..."}
                </div>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSend} className="p-6 bg-white/[0.02] border-t border-border flex gap-4">
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={user ? "Type your message..." : "Sign in to chat"}
            disabled={!user}
            className="flex-1 bg-white/5 border border-border rounded-2xl px-6 py-3 text-sm focus:outline-none focus:border-champagne transition-colors"
          />
          <button 
            type="submit"
            disabled={!user || !input.trim()}
            className="p-4 rounded-2xl bg-champagne text-obsidian hover:bg-ivory transition-colors disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer className="bg-obsidian py-12 px-8 md:px-24 border-t border-border">
    <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-champagne" />
        <span className="font-bold tracking-tighter text-lg uppercase">Monolite Consult</span>
      </div>
      <div className="flex items-center gap-8 text-[10px] uppercase tracking-widest text-ivory/40">
        <span>&copy; 2024 Monolite Research</span>
        <span>Privacy Protocol</span>
        <span>Terms of Access</span>
      </div>
      <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-border">
        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
        <span className="font-mono text-[9px] uppercase tracking-widest text-ivory/60">System Operational</span>
      </div>
    </div>
  </footer>
);

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setIsAuthReady(true);
      if (u) {
        // Sync user profile to Firestore
        const userRef = doc(db, "users", u.uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          await setDoc(userRef, {
            uid: u.uid,
            email: u.email,
            displayName: u.displayName,
            photoURL: u.photoURL,
            role: 'client',
            createdAt: serverTimestamp()
          });
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = () => signOut(auth);

  if (!isAuthReady) {
    return (
      <div className="h-screen w-full bg-obsidian flex items-center justify-center">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-2 border-champagne border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="relative selection:bg-champagne selection:text-obsidian scroll-smooth">
      <div className="noise-overlay" />
      <Navbar user={user} onLogin={handleLogin} onLogout={handleLogout} />
      <main>
        <Hero onAction={() => document.getElementById('bookings')?.scrollIntoView({ behavior: 'smooth' })} />
        <BookingSystem user={user} />
        <ChatSystem user={user} />
      </main>
      <Footer />
    </div>
  );
}
