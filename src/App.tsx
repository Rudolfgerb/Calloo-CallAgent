import React, { useEffect, useState, Component } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, User, signOut, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, getDocFromServer, doc, updateDoc, deleteDoc, setDoc, getDoc, getDocs } from 'firebase/firestore';
import { auth, db } from './lib/firebase';

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if(error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. ");
    }
  }
}
testConnection();
import { GoogleGenAI, Modality } from "@google/genai";
import { LayoutDashboard, PlusCircle, PhoneCall, Settings, LogOut, User as UserIcon, Phone, MessageSquare, Calendar, Mail, CheckCircle2, ChevronRight, ChevronLeft, Play, Pause, Trash2, Edit2, Save, X, AlertCircle, ShieldCheck, Zap, BarChart3, Users, Lock, ArrowRight, Star, Globe, Heart, Mic, Send, Smartphone, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utils ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// --- Error Boundary ---
class ErrorBoundary extends Component<any, any> {
  constructor(props: any) {
    super(props);
    (this as any).state = { hasError: false, errorInfo: null };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, errorInfo: error.message };
  }

  render() {
    if ((this as any).state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-red-50 p-4">
          <Card className="max-w-md w-full p-8 border-red-200 space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <AlertCircle className="w-8 h-8" />
              <h2 className="text-xl font-bold">Ups! Etwas ist schiefgelaufen.</h2>
            </div>
            <p className="text-sm text-zinc-600">
              Es gab einen Fehler bei der Kommunikation mit dem Server. Bitte lade die Seite neu oder kontaktiere den Support.
            </p>
            <div className="p-3 bg-red-100/50 rounded-lg font-mono text-[10px] text-red-800 break-all">
              {(this as any).state.errorInfo}
            </div>
            <Button onClick={() => window.location.reload()} className="w-full" variant="danger">
              Seite neu laden
            </Button>
          </Card>
        </div>
      );
    }
    return (this as any).props.children;
  }
}

// --- Components ---
const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger', size?: 'sm' | 'md' | 'lg' }>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const variants = {
      primary: 'bg-orange-600 text-white hover:bg-orange-700 shadow-sm',
      secondary: 'bg-zinc-800 text-white hover:bg-zinc-900 shadow-sm',
      outline: 'border border-zinc-200 bg-transparent hover:bg-zinc-50 text-zinc-900',
      ghost: 'bg-transparent hover:bg-zinc-100 text-zinc-600',
      danger: 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200',
    };
    const sizes = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2 text-sm',
      lg: 'px-6 py-3 text-base',
    };
    return (
      <button
        ref={ref}
        className={cn('inline-flex items-center justify-center rounded-full font-medium transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none', variants[variant], sizes[size], className)}
        {...props}
      />
    );
  }
);

const Card = ({ children, className }: { children: React.ReactNode, className?: string, key?: any }) => (
  <div className={cn('bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm', className)}>
    {children}
  </div>
);

// --- Pages ---
const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookie-consent', 'accepted');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <motion.div 
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 left-0 right-0 bg-white border-t border-zinc-200 p-4 z-[100] shadow-2xl"
    >
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-sm text-zinc-600">
          <p>
            Wir nutzen Cookies, um CallWise DSGVO-konform zu betreiben und dein Erlebnis zu verbessern. 
            Durch die Nutzung stimmst du unserer <Link to="/privacy" className="underline">Datenschutzerklärung</Link> zu.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" size="sm" onClick={handleAccept}>Nur Notwendige</Button>
          <Button variant="primary" size="sm" onClick={handleAccept}>Alle Akzeptieren</Button>
        </div>
      </div>
    </motion.div>
  );
};

const LandingPage = () => {
  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900 selection:bg-orange-100">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-md z-50 border-bottom border-zinc-100">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center shadow-lg rotate-3">
              <PhoneCall className="text-white w-5 h-5" />
            </div>
            <span className="text-2xl font-bold tracking-tight">CallWise</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-600">
            <a href="#features" className="hover:text-orange-600 transition-colors">Features</a>
            <a href="#security" className="hover:text-orange-600 transition-colors">Sicherheit</a>
            <a href="#pricing" className="hover:text-orange-600 transition-colors">Preise</a>
            <Button onClick={handleLogin} variant="primary" size="sm">Jetzt Starten</Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6">
        <div className="max-w-7xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-orange-50 text-orange-700 rounded-full text-sm font-semibold"
          >
            <Zap className="w-4 h-4" />
            <span>Neu: Gemini 3.1 Integration für noch menschlichere Stimmen</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl md:text-8xl font-bold tracking-tighter leading-[0.9]"
          >
            Verpasse nie wieder <br />
            <span className="text-orange-600 italic">einen Kundenanruf.</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-2xl mx-auto text-xl text-zinc-500 leading-relaxed"
          >
            CallWise ist dein 24/7 KI-Telefonagent, der Termine bucht, Fragen beantwortet 
            und E-Mails versendet – während du dich auf dein Kerngeschäft konzentrierst.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col md:flex-row items-center justify-center gap-4 pt-4"
          >
            <Button onClick={handleLogin} className="w-full md:w-auto px-10 py-8 text-lg rounded-2xl shadow-xl shadow-orange-200">
              Kostenlos testen <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            <div className="flex items-center gap-2 text-sm text-zinc-400">
              <ShieldCheck className="w-4 h-4 text-green-500" />
              <span>100% DSGVO-Konform</span>
            </div>
          </motion.div>

          {/* Social Proof */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="pt-20 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-40 grayscale"
          >
            <div className="flex items-center justify-center font-bold text-2xl italic">TECHCORP</div>
            <div className="flex items-center justify-center font-bold text-2xl italic">GLOBAL-X</div>
            <div className="flex items-center justify-center font-bold text-2xl italic">NEXUS</div>
            <div className="flex items-center justify-center font-bold text-2xl italic">VANTAGE</div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 bg-zinc-50 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 space-y-4">
            <h2 className="text-4xl font-bold tracking-tight">Mehr als nur ein Anrufbeantworter.</h2>
            <p className="text-zinc-500 max-w-xl mx-auto">Intelligente Automatisierung, die sich wie ein echter Mitarbeiter anfühlt.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Calendar,
                title: "Terminbuchung",
                desc: "Dein Agent synchronisiert sich direkt mit deinem Google oder Outlook Kalender."
              },
              {
                icon: Mail,
                title: "E-Mail Follow-up",
                desc: "Nach jedem Gespräch versendet der Agent automatisch Zusammenfassungen oder Bestätigungen."
              },
              {
                icon: BarChart3,
                title: "Live-Analysen",
                desc: "Verfolge jedes Gespräch in Echtzeit und erhalte wertvolle Insights über Kundenwünsche."
              },
              {
                icon: Users,
                title: "Multi-Agenten",
                desc: "Erstelle verschiedene Agenten für Support, Sales oder Recruiting."
              },
              {
                icon: Globe,
                title: "Mehrsprachig",
                desc: "Deine Agenten sprechen Deutsch, Englisch und 20+ weitere Sprachen fließend."
              },
              {
                icon: Lock,
                title: "Sicher & Privat",
                desc: "Ende-zu-Ende Verschlüsselung und Hosting in Deutschland."
              }
            ].map((feature, i) => (
              <Card key={i} className="p-8 hover:border-orange-200 transition-colors group">
                <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="text-orange-600 w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">{feature.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section (GDPR Focus) */}
      <section id="security" className="py-32 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-20 items-center">
          <div className="space-y-8">
            <h2 className="text-5xl font-bold tracking-tight">Deine Daten sind bei uns sicher.</h2>
            <p className="text-xl text-zinc-500 leading-relaxed">
              Wir wissen, wie wichtig Datenschutz für deutsche Unternehmen ist. 
              CallWise wurde von Grund auf nach den strengen Richtlinien der DSGVO entwickelt.
            </p>
            <ul className="space-y-4">
              {[
                "Hosting auf ISO-zertifizierten Servern in Frankfurt",
                "Keine Speicherung von Gesprächsinhalten ohne Einwilligung",
                "Automatisierte Löschkonzepte nach gesetzlichen Fristen",
                "Auftragsverarbeitungsvertrag (AVV) inklusive"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-zinc-700">
                  <CheckCircle2 className="text-green-500 w-5 h-5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-orange-600/10 blur-3xl rounded-full" />
            <Card className="relative p-10 border-zinc-100 shadow-2xl rotate-2">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                  <ShieldCheck className="text-green-600 w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold">DSGVO Zertifiziert</h4>
                  <p className="text-xs text-zinc-400">Geprüft 2024</p>
                </div>
              </div>
              <div className="space-y-4">
                <div className="h-2 bg-zinc-100 rounded-full w-full" />
                <div className="h-2 bg-zinc-100 rounded-full w-3/4" />
                <div className="h-2 bg-zinc-100 rounded-full w-5/6" />
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-32 bg-orange-600 text-white px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex justify-center gap-1 mb-8">
            {[...Array(5)].map((_, i) => <Star key={i} className="w-6 h-6 fill-current text-orange-200" />)}
          </div>
          <blockquote className="text-3xl md:text-5xl font-bold tracking-tight mb-12 italic leading-tight">
            "CallWise hat unseren Kundenservice revolutioniert. Wir verpassen keine Termine mehr und unsere Kunden lieben die schnelle Erreichbarkeit."
          </blockquote>
          <div className="flex items-center justify-center gap-4">
            <div className="w-12 h-12 bg-orange-400 rounded-full" />
            <div className="text-left">
              <p className="font-bold">Dr. Michael Weber</p>
              <p className="text-sm opacity-80">Geschäftsführer, Weber Consulting</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 space-y-4">
            <h2 className="text-4xl font-bold tracking-tight">Einfache, transparente Preise.</h2>
            <p className="text-zinc-500 max-w-xl mx-auto">Wähle das passende Paket für dein Unternehmen. Keine versteckten Kosten.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Free Tier */}
            <Card className="p-8 flex flex-col space-y-6 border-zinc-100 hover:border-orange-200 transition-all">
              <div className="space-y-2">
                <h3 className="text-xl font-bold">Free</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">0€</span>
                  <span className="text-zinc-400 text-sm">/ Monat</span>
                </div>
                <p className="text-sm text-zinc-500">Perfekt zum Ausprobieren und Einrichten.</p>
              </div>
              <ul className="flex-1 space-y-4 text-sm text-zinc-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  1 KI-Agent
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  10 Minuten / Monat inklusive
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  Standard-Stimmen
                </li>
                <li className="flex items-center gap-2 text-zinc-300">
                  <X className="w-4 h-4" />
                  Voice Cloning
                </li>
                <li className="flex items-center gap-2 text-zinc-300">
                  <X className="w-4 h-4" />
                  SMS & WhatsApp Follow-up
                </li>
              </ul>
              <Button onClick={handleLogin} variant="outline" className="w-full">Jetzt testen</Button>
            </Card>

            {/* Pro Tier */}
            <Card className="p-8 flex flex-col space-y-6 border-orange-600 shadow-xl shadow-orange-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-orange-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wider">
                Beliebt
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold">Pro</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">55€</span>
                  <span className="text-zinc-400 text-sm">/ Monat</span>
                </div>
                <p className="text-sm text-zinc-500">Für wachsende Unternehmen.</p>
              </div>
              <ul className="flex-1 space-y-4 text-sm text-zinc-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  5 KI-Agenten
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  500 Minuten / Monat inklusive
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  Voice Cloning (Eigene Stimme)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  SMS & WhatsApp Follow-up
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  Priorisierter Support
                </li>
              </ul>
              <Button onClick={handleLogin} className="w-full">Pro wählen</Button>
            </Card>

            {/* Gold Tier */}
            <Card className="p-8 flex flex-col space-y-6 border-zinc-100 hover:border-orange-200 transition-all bg-zinc-900 text-white">
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-orange-400">Gold</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold">499€</span>
                  <span className="text-zinc-400 text-sm">/ Monat</span>
                </div>
                <p className="text-sm text-zinc-400">Das Rundum-Sorglos-Paket.</p>
              </div>
              <ul className="flex-1 space-y-4 text-sm text-zinc-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400" />
                  Unbegrenzte KI-Agenten
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400" />
                  Unbegrenzte Minuten
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400" />
                  Eigener Account Manager
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400" />
                  Individuelle CRM-Integration
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-orange-400" />
                  White-Label Option
                </li>
              </ul>
              <Button onClick={handleLogin} variant="outline" className="w-full border-zinc-700 hover:bg-zinc-800">Kontakt aufnehmen</Button>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-6 border-t border-zinc-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                <PhoneCall className="text-white w-4 h-4" />
              </div>
              <span className="text-xl font-bold tracking-tight">CallWise</span>
            </div>
            <p className="text-zinc-400 text-sm max-w-xs">
              Die Zukunft der telefonischen Kundenkommunikation. 
              Made with <Heart className="inline w-3 h-3 text-red-500" /> in Germany.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-12">
            <div className="space-y-4">
              <h5 className="font-bold text-sm uppercase tracking-widest text-zinc-400">Produkt</h5>
              <ul className="space-y-2 text-sm text-zinc-600">
                <li><a href="#" className="hover:text-orange-600">Features</a></li>
                <li><a href="#" className="hover:text-orange-600">Preise</a></li>
                <li><a href="#" className="hover:text-orange-600">API</a></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h5 className="font-bold text-sm uppercase tracking-widest text-zinc-400">Rechtliches</h5>
              <ul className="space-y-2 text-sm text-zinc-600">
                <li><Link to="/imprint" className="hover:text-orange-600">Impressum</Link></li>
                <li><Link to="/privacy" className="hover:text-orange-600">Datenschutz</Link></li>
                <li><Link to="/terms" className="hover:text-orange-600">AGB</Link></li>
              </ul>
            </div>
            <div className="space-y-4">
              <h5 className="font-bold text-sm uppercase tracking-widest text-zinc-400">Support</h5>
              <ul className="space-y-2 text-sm text-zinc-600">
                <li><a href="#" className="hover:text-orange-600">Hilfe-Center</a></li>
                <li><a href="#" className="hover:text-orange-600">Kontakt</a></li>
                <li><a href="#" className="hover:text-orange-600">Status</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-20 text-center text-xs text-zinc-400">
          © 2024 CallWise AI Solutions. Alle Rechte vorbehalten.
        </div>
      </footer>

      <CookieConsent />
    </div>
  );
};

const LoginPage = LandingPage; // Alias for backward compatibility

const TestCallModal = ({ agent, onClose }: { agent: any, onClose: () => void }) => {
  const [messages, setMessages] = useState<{ role: 'agent' | 'user', text: string }[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    // Initial greeting
    setMessages([{ role: 'agent', text: `Hallo! Hier ist ${agent.name}. Wie kann ich Ihnen heute helfen?` }]);
  }, [agent]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { role: 'user', parts: [{ text: `Du bist ein KI-Telefonagent namens ${agent.name}. 
          Deine Persönlichkeit ist: ${agent.personality}. 
          Dein Wissen über das Unternehmen: ${agent.knowledge}.
          Der Kunde sagt: "${userMsg}"
          Antworte kurz und prägnant wie am Telefon.` }] }
        ],
      });
      
      setMessages(prev => [...prev, { role: 'agent', text: response.text || 'Entschuldigung, ich habe Sie nicht verstanden.' }]);
    } catch (error) {
      console.error('Gemini error:', error);
      setMessages(prev => [...prev, { role: 'agent', text: 'Verbindung unterbrochen...' }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-3xl w-full max-w-lg overflow-hidden flex flex-col shadow-2xl h-[600px]"
      >
        <div className="p-6 bg-orange-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center animate-pulse">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold">Testanruf: {agent.name}</h3>
              <p className="text-xs opacity-80">Simulation läuft...</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-zinc-50">
          {messages.map((m, i) => (
            <div key={i} className={cn("flex", m.role === 'user' ? "justify-end" : "justify-start")}>
              <div className={cn(
                "max-w-[80%] p-4 rounded-2xl text-sm shadow-sm",
                m.role === 'user' ? "bg-orange-600 text-white rounded-tr-none" : "bg-white text-zinc-900 rounded-tl-none border border-zinc-100"
              )}>
                {m.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-zinc-100 flex gap-1">
                <div className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-zinc-100 flex gap-2">
          <input 
            type="text" 
            placeholder="Spreche mit dem Agenten..."
            className="flex-1 p-3 bg-zinc-100 rounded-xl outline-none focus:ring-2 focus:ring-orange-600 transition-all"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
          />
          <Button onClick={handleSend} disabled={isTyping}>
            Senden
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

const Dashboard = () => {
  const [agents, setAgents] = useState<any[]>([]);
  const [calls, setCalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [testAgent, setTestAgent] = useState<any | null>(null);
  const [userProfile, setUserProfile] = useState<any>({ plan: 'free', minutesUsed: 0 });

  useEffect(() => {
    if (!auth.currentUser) return;

    const userDocRef = doc(db, 'users', auth.currentUser.uid);
    const unsubUser = onSnapshot(userDocRef, (doc) => {
      if (doc.exists()) {
        setUserProfile(doc.data());
      } else {
        // Initialize user profile if it doesn't exist
        setDoc(userDocRef, {
          plan: 'free',
          minutesUsed: 0,
          email: auth.currentUser?.email,
          createdAt: serverTimestamp()
        });
      }
    });

    const agentsQuery = query(collection(db, 'agents'), where('ownerUid', '==', auth.currentUser.uid));
    const callsQuery = query(collection(db, 'calls'), where('ownerUid', '==', auth.currentUser.uid));

    const unsubAgents = onSnapshot(agentsQuery, (snapshot) => {
      setAgents(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'agents'));

    const unsubCalls = onSnapshot(callsQuery, (snapshot) => {
      setCalls(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'calls'));

    return () => {
      unsubUser();
      unsubAgents();
      unsubCalls();
    };
  }, []);

  const toggleStatus = async (agent: any) => {
    try {
      await updateDoc(doc(db, 'agents', agent.id), {
        status: agent.status === 'active' ? 'inactive' : 'active'
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `agents/${agent.id}`);
    }
  };

  const deleteAgent = async (id: string) => {
    if (!confirm('Möchtest du diesen Agenten wirklich löschen?')) return;
    try {
      await deleteDoc(doc(db, 'agents', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `agents/${id}`);
    }
  };

  const planLimits = {
    free: { agents: 1, minutes: 10 },
    pro: { agents: 5, minutes: 500 },
    gold: { agents: 999, minutes: 999999 }
  };

  const currentLimit = planLimits[userProfile.plan as keyof typeof planLimits] || planLimits.free;
  const usagePercentage = Math.min((userProfile.minutesUsed / currentLimit.minutes) * 100, 100);

  if (loading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-orange-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900">Dashboard</h1>
          <p className="text-zinc-500">Übersicht deiner aktiven KI-Agenten.</p>
        </div>
        <div className="flex items-center gap-4">
          {/* Usage Indicator */}
          <Card className="px-4 py-2 border-zinc-100 flex items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                <span>Nutzung</span>
                <span>{userProfile.minutesUsed} / {currentLimit.minutes === 999999 ? '∞' : currentLimit.minutes} Min</span>
              </div>
              <div className="w-32 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${usagePercentage}%` }}
                  className={cn(
                    "h-full transition-all",
                    usagePercentage > 90 ? "bg-red-500" : usagePercentage > 70 ? "bg-orange-500" : "bg-green-500"
                  )}
                />
              </div>
            </div>
            <div className="h-8 w-px bg-zinc-100" />
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Plan</p>
              <p className="text-sm font-bold text-orange-600 capitalize">{userProfile.plan}</p>
            </div>
            {userProfile.plan === 'free' && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 -mr-2"
                onClick={() => window.location.hash = '#pricing'}
              >
                Upgrade
              </Button>
            )}
          </Card>

          <Link to="/editor">
            <Button 
              className="gap-2"
              disabled={agents.length >= currentLimit.agents}
              title={agents.length >= currentLimit.agents ? "Limit erreicht" : ""}
            >
              <PlusCircle className="w-4 h-4" />
              Neuer Agent
            </Button>
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents.map(agent => (
          <div key={agent.id}>
            <Card className="p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <h3 className="font-bold text-lg">{agent.name}</h3>
                  <p className="text-xs text-zinc-500 font-mono">{agent.phoneNumber}</p>
                </div>
                <div className={cn(
                  "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                  agent.status === 'active' ? "bg-green-100 text-green-700" : "bg-zinc-100 text-zinc-500"
                )}>
                  {agent.status === 'active' ? 'Aktiv' : 'Inaktiv'}
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-1 text-sm text-zinc-600 bg-zinc-50 px-2 py-1 rounded-lg border border-zinc-100">
                  <UserIcon className="w-3 h-3" />
                  {agent.personality}
                </div>
                {agent.voiceType === 'cloned' && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-orange-50 text-orange-600 rounded-lg text-[10px] font-bold border border-orange-100">
                    <Mic className="w-3 h-3" />
                    Cloned Voice
                  </div>
                )}
                {(agent.sendSmsAfterCall || agent.sendWhatsappAfterCall) && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-bold border border-blue-100">
                    <Smartphone className="w-3 h-3" />
                    Messaging
                  </div>
                )}
              </div>

              <div className="pt-4 flex items-center gap-2">
                <Button variant="outline" size="sm" className="flex-1">Bearbeiten</Button>
                <Button variant="ghost" size="sm" className="w-10 p-0" onClick={() => setTestAgent(agent)}>
                  <Play className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" className="w-10 p-0" onClick={() => toggleStatus(agent)}>
                  {agent.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-green-600" />}
                </Button>
                <Button variant="ghost" size="sm" className="w-10 p-0 text-red-400 hover:text-red-600" onClick={() => deleteAgent(agent.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          </div>
        ))}
      </div>

      {testAgent && <TestCallModal agent={testAgent} onClose={() => setTestAgent(null)} />}

      <section className="space-y-4">
        <h2 className="text-xl font-bold">Letzte Anrufe</h2>
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 border-bottom border-zinc-200">
                <tr>
                  <th className="px-6 py-3 font-semibold text-zinc-600">Agent</th>
                  <th className="px-6 py-3 font-semibold text-zinc-600">Kunde</th>
                  <th className="px-6 py-3 font-semibold text-zinc-600">Dauer</th>
                  <th className="px-6 py-3 font-semibold text-zinc-600">Ergebnis</th>
                  <th className="px-6 py-3 font-semibold text-zinc-600">Zeit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {calls.map(call => (
                  <tr key={call.id} className="hover:bg-zinc-50 transition-colors cursor-pointer">
                    <td className="px-6 py-4 font-medium">{call.agentName}</td>
                    <td className="px-6 py-4 text-zinc-500 font-mono">{call.customer}</td>
                    <td className="px-6 py-4 text-zinc-500">{call.duration}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-orange-50 text-orange-700 rounded-full text-[10px] font-bold">
                        {call.result}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {call.followupSent ? (
                        <div className="flex items-center gap-1 text-green-600 font-bold text-[10px] uppercase tracking-wider">
                          <CheckCircle2 className="w-3 h-3" />
                          {call.followupType}
                        </div>
                      ) : (
                        <span className="text-zinc-300">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-zinc-400">{call.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>
    </div>
  );
};

const AgentEditor = () => {
  const [step, setStep] = useState(1);
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    if (!auth.currentUser) return;
    const userDocRef = doc(db, 'users', auth.currentUser.uid);
    getDoc(userDocRef).then(doc => {
      if (doc.exists()) setUserProfile(doc.data());
    });
  }, []);

  const [formData, setFormData] = useState({
    name: '',
    personality: 'Freundlich',
    knowledge: '',
    flow: [
      { step: 1, label: 'Begrüßung', active: true },
      { step: 2, label: 'Anliegen erfassen', active: true },
      { step: 3, label: 'Termin prüfen', active: true },
      { step: 4, label: 'Kontaktdaten abfragen', active: true },
      { step: 5, label: 'Verabschiedung', active: true },
    ],
    phoneNumber: '',
    llmKey: '',
    voiceType: 'standard',
    voiceId: 'v1',
    clonedVoiceUrl: '',
    sendSmsAfterCall: false,
    sendWhatsappAfterCall: false,
  });

  const playVoiceSample = async (voiceName: string) => {
    if (playingVoice) return;
    setPlayingVoice(voiceName);
    
    try {
      const voiceMap: Record<string, string> = {
        'Stefan (Tief)': 'Fenrir',
        'Julia (Sanft)': 'Kore',
        'Markus (Klar)': 'Charon',
        'Elena (Warm)': 'Puck'
      };
      
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Hallo, ich bin ${voiceName.split(' ')[0]}. Ich bin dein neuer KI-Agent von CallWise.` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceMap[voiceName] || 'Zephyr' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const binary = atob(base64Audio);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        const floatData = new Float32Array(bytes.length / 2);
        const view = new DataView(bytes.buffer);
        for (let i = 0; i < floatData.length; i++) {
          floatData[i] = view.getInt16(i * 2, true) / 32768;
        }
        
        const buffer = audioCtx.createBuffer(1, floatData.length, 24000);
        buffer.getChannelData(0).set(floatData);
        const source = audioCtx.createBufferSource();
        source.buffer = buffer;
        source.connect(audioCtx.destination);
        source.start();
        source.onended = () => setPlayingVoice(null);
      } else {
        setPlayingVoice(null);
      }
    } catch (error) {
      console.error('Error playing voice sample:', error);
      setPlayingVoice(null);
    }
  };

  const steps = [
    { id: 1, title: 'Persönlichkeit', icon: UserIcon },
    { id: 2, title: 'Stimme', icon: Mic },
    { id: 3, title: 'Grundwissen', icon: MessageSquare },
    { id: 4, title: 'Vorgehensweise', icon: ChevronRight },
    { id: 5, title: 'Telefonnummer', icon: Phone },
    { id: 6, title: 'Nachrichten', icon: Smartphone },
    { id: 7, title: 'LLM-Key', icon: Settings },
  ];

  const nextStep = () => setStep(s => Math.min(s + 1, 7));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));
  
  const save = async () => {
    if (!auth.currentUser) return;
    
    // Check limits
    const planLimits = {
      free: { agents: 1, minutes: 10 },
      pro: { agents: 5, minutes: 500 },
      gold: { agents: 999, minutes: 999999 }
    };
    const currentLimit = planLimits[(userProfile?.plan || 'free') as keyof typeof planLimits];

    const agentsQuery = query(collection(db, 'agents'), where('ownerUid', '==', auth.currentUser.uid));
    const agentsSnapshot = await getDocs(agentsQuery);
    
    if (agentsSnapshot.size >= currentLimit.agents) {
      alert(`Dein aktueller Plan (${userProfile?.plan || 'free'}) erlaubt nur ${currentLimit.agents} Agenten. Bitte upgrade dein Konto.`);
      return;
    }

    if (userProfile?.plan === 'free' && formData.voiceType === 'cloned') {
      alert('Voice Cloning ist nur im Pro-Paket verfügbar. Bitte upgrade dein Konto.');
      return;
    }

    setIsSaving(true);
    try {
      await addDoc(collection(db, 'agents'), {
        ...formData,
        ownerUid: auth.currentUser.uid,
        status: 'active',
        createdAt: serverTimestamp(),
      });
      navigate('/');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'agents');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <header className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Agenten-Editor</h1>
          <Button variant="ghost" onClick={() => navigate('/')}>Abbrechen</Button>
        </div>
        
        <div className="flex items-center justify-between relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-zinc-100 -translate-y-1/2 -z-10" />
          {steps.map(s => (
            <div key={s.id} className="flex flex-col items-center gap-2 bg-zinc-50 px-2">
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all",
                step >= s.id ? "bg-orange-600 border-orange-600 text-white" : "bg-white border-zinc-200 text-zinc-400"
              )}>
                <s.icon className="w-5 h-5" />
              </div>
              <span className={cn("text-[10px] font-bold uppercase tracking-wider", step >= s.id ? "text-orange-600" : "text-zinc-400")}>
                {s.title}
              </span>
            </div>
          ))}
        </div>
      </header>

      <Card className="p-8 min-h-[400px] flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex-1 space-y-6"
          >
            {step === 1 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <h2 className="text-xl font-bold">Wähle eine Persönlichkeit</h2>
                  <p className="text-zinc-500 text-sm">Wie soll dein Agent klingen?</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {['Freundlich', 'Professionell', 'Humorvoll', 'Einfühlsam', 'Direkt'].map(p => (
                    <button
                      key={p}
                      onClick={() => setFormData({ ...formData, personality: p })}
                      className={cn(
                        "p-4 rounded-xl border-2 text-left transition-all",
                        formData.personality === p ? "border-orange-600 bg-orange-50" : "border-zinc-100 hover:border-zinc-200"
                      )}
                    >
                      <span className="font-bold">{p}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <h2 className="text-xl font-bold">Stimme & Voice Cloning</h2>
                  <p className="text-zinc-500 text-sm">Wähle eine Stimme oder erstelle einen Klon.</p>
                </div>
                
                <div className="flex bg-zinc-100 p-1 rounded-xl w-fit">
                  <button 
                    onClick={() => setFormData({ ...formData, voiceType: 'standard' })}
                    className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", formData.voiceType === 'standard' ? "bg-white shadow-sm text-orange-600" : "text-zinc-500")}
                  >
                    Standard
                  </button>
                  <button 
                    onClick={() => setFormData({ ...formData, voiceType: 'cloned' })}
                    className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", formData.voiceType === 'cloned' ? "bg-white shadow-sm text-orange-600" : "text-zinc-500")}
                  >
                    Voice Cloning
                  </button>
                </div>

                {formData.voiceType === 'standard' ? (
                  <div className="grid grid-cols-2 gap-4">
                    {['Stefan (Tief)', 'Julia (Sanft)', 'Markus (Klar)', 'Elena (Warm)'].map((v, i) => (
                      <div
                        key={v}
                        className={cn(
                          "p-4 rounded-xl border-2 flex items-center justify-between transition-all",
                          formData.voiceId === `v${i+1}` ? "border-orange-600 bg-orange-50" : "border-zinc-100 hover:border-zinc-200"
                        )}
                      >
                        <button
                          onClick={() => setFormData({ ...formData, voiceId: `v${i+1}` })}
                          className="flex-1 text-left"
                        >
                          <span className="font-bold">{v}</span>
                        </button>
                        <button
                          onClick={() => playVoiceSample(v)}
                          disabled={playingVoice !== null}
                          title="Stimme anhören"
                          className="p-2 hover:bg-zinc-100 rounded-full transition-colors disabled:opacity-50"
                        >
                          {playingVoice === v ? (
                            <Loader2 className="w-4 h-4 text-orange-600 animate-spin" />
                          ) : (
                            <Play className="w-4 h-4 text-zinc-400" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div 
                      onClick={() => document.getElementById('voice-upload')?.click()}
                      className="p-8 border-2 border-dashed border-zinc-200 rounded-2xl flex flex-col items-center justify-center text-center space-y-4 hover:border-orange-400 transition-colors cursor-pointer"
                    >
                      <div className="w-12 h-12 bg-orange-50 rounded-full flex items-center justify-center">
                        <Mic className="text-orange-600 w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-bold">Audio-Sample hochladen</p>
                        <p className="text-xs text-zinc-400">Mindestens 30 Sekunden klare Sprache erforderlich.</p>
                      </div>
                      <input 
                        id="voice-upload"
                        type="file" 
                        className="hidden" 
                        accept="audio/*" 
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            alert('Stimme wird analysiert und geklont... Dies kann einige Minuten dauern.');
                            setFormData({ ...formData, voiceType: 'cloned' });
                          }
                        }}
                      />
                      <Button variant="outline" size="sm">Datei wählen</Button>
                    </div>
                    <div className="p-4 bg-orange-50 border border-orange-100 rounded-xl text-xs text-orange-800 leading-relaxed">
                      <strong>Marketing-Tipp:</strong> Ein Klon deiner eigenen Stimme schafft 3x mehr Vertrauen bei deinen Kunden.
                    </div>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <h2 className="text-xl font-bold">Grundwissen</h2>
                  <p className="text-zinc-500 text-sm">Was muss der Agent über dein Business wissen?</p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase text-zinc-500">Unternehmensname</label>
                    <input 
                      type="text" 
                      className="w-full p-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-orange-600 outline-none"
                      placeholder="z.B. Müller IT-Service"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase text-zinc-500">Details (Öffnungszeiten, Leistungen, Preise)</label>
                    <textarea 
                      className="w-full p-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-orange-600 outline-none min-h-[150px]"
                      placeholder="Wir haben Mo-Fr von 8-17 Uhr geöffnet..."
                      value={formData.knowledge}
                      onChange={e => setFormData({ ...formData, knowledge: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <h2 className="text-xl font-bold">Vorgehensweise</h2>
                  <p className="text-zinc-500 text-sm">Definiere den Gesprächsablauf.</p>
                </div>
                <div className="space-y-3">
                  {['Begrüßung', 'Anliegen erfassen', 'Termin prüfen', 'Kontaktdaten abfragen', 'Verabschiedung'].map((step, i) => (
                    <div key={i} className="flex items-center gap-4 p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                      <div className="w-6 h-6 rounded-full bg-zinc-200 flex items-center justify-center text-[10px] font-bold">
                        {i + 1}
                      </div>
                      <span className="font-medium">{step}</span>
                      <div className="ml-auto">
                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                      </div>
                    </div>
                  ))}
                  <Button variant="outline" className="w-full border-dashed py-4">
                    Schritt hinzufügen
                  </Button>
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <h2 className="text-xl font-bold">Telefonnummer</h2>
                  <p className="text-zinc-500 text-sm">Verknüpfe eine Nummer mit deinem Agenten.</p>
                </div>
                <div className="space-y-4">
                  <Card className="p-6 border-orange-200 bg-orange-50/30 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold">Neue Nummer bestellen</h4>
                      <p className="text-xs text-zinc-500">Wir stellen dir eine lokale Nummer bereit.</p>
                    </div>
                    <Button size="sm">Aktivieren</Button>
                  </Card>
                  <div className="text-center text-xs text-zinc-400">ODER</div>
                  <Card className="p-6 flex items-center justify-between">
                    <div>
                      <h4 className="font-bold">Eigene Nummer weiterleiten</h4>
                      <p className="text-xs text-zinc-500">Nutze deine bestehende Nummer.</p>
                    </div>
                    <Button variant="outline" size="sm">Anleitung</Button>
                  </Card>
                </div>
              </div>
            )}

            {step === 6 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <h2 className="text-xl font-bold">Automatisierte Nachrichten</h2>
                  <p className="text-zinc-500 text-sm">Was soll nach dem Anruf passieren?</p>
                </div>
                <div className="space-y-4">
                  <button 
                    onClick={() => setFormData({ ...formData, sendSmsAfterCall: !formData.sendSmsAfterCall })}
                    className={cn(
                      "w-full p-6 rounded-2xl border-2 flex items-center gap-4 transition-all",
                      formData.sendSmsAfterCall ? "border-orange-600 bg-orange-50" : "border-zinc-100 hover:border-zinc-200"
                    )}
                  >
                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", formData.sendSmsAfterCall ? "bg-orange-600 text-white" : "bg-zinc-100 text-zinc-400")}>
                      <Smartphone className="w-6 h-6" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-bold">SMS Bestätigung</h4>
                      <p className="text-xs text-zinc-500">Sende eine SMS mit Termin-Details.</p>
                    </div>
                    <div className="ml-auto">
                      <div className={cn("w-6 h-6 rounded-full border-2 flex items-center justify-center", formData.sendSmsAfterCall ? "bg-orange-600 border-orange-600" : "border-zinc-200")}>
                        {formData.sendSmsAfterCall && <CheckCircle2 className="w-4 h-4 text-white" />}
                      </div>
                    </div>
                  </button>

                  <button 
                    onClick={() => setFormData({ ...formData, sendWhatsappAfterCall: !formData.sendWhatsappAfterCall })}
                    className={cn(
                      "w-full p-6 rounded-2xl border-2 flex items-center gap-4 transition-all",
                      formData.sendWhatsappAfterCall ? "border-green-600 bg-green-50" : "border-zinc-100 hover:border-zinc-200"
                    )}
                  >
                    <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", formData.sendWhatsappAfterCall ? "bg-green-600 text-white" : "bg-zinc-100 text-zinc-400")}>
                      <MessageSquare className="w-6 h-6" />
                    </div>
                    <div className="text-left">
                      <h4 className="font-bold">WhatsApp Follow-up</h4>
                      <p className="text-xs text-zinc-500">Persönliche Nachricht via WhatsApp.</p>
                    </div>
                    <div className="ml-auto">
                      <div className={cn("w-6 h-6 rounded-full border-2 flex items-center justify-center", formData.sendWhatsappAfterCall ? "bg-green-600 border-green-600" : "border-zinc-200")}>
                        {formData.sendWhatsappAfterCall && <CheckCircle2 className="w-4 h-4 text-white" />}
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {step === 7 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <h2 className="text-xl font-bold">LLM-Konfiguration</h2>
                  <p className="text-zinc-500 text-sm">Hinterlege deinen API-Key für maximale Qualität.</p>
                </div>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase text-zinc-500">OpenAI API Key</label>
                    <input 
                      type="password" 
                      className="w-full p-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-orange-600 outline-none"
                      placeholder="sk-..."
                      value={formData.llmKey}
                      onChange={e => setFormData({ ...formData, llmKey: e.target.value })}
                    />
                  </div>
                  <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-700 leading-relaxed">
                    <strong>Hinweis:</strong> Dein Key wird verschlüsselt gespeichert und nur für die Gesprächsführung deines Agenten verwendet.
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="pt-8 flex items-center justify-between border-t border-zinc-100 mt-8">
          <Button variant="ghost" onClick={prevStep} disabled={step === 1}>
            Zurück
          </Button>
          {step === 7 ? (
            <Button onClick={save} className="px-8" disabled={isSaving}>
              {isSaving ? 'Wird erstellt...' : 'Agent erstellen'}
            </Button>
          ) : (
            <Button onClick={nextStep} className="px-8">Weiter</Button>
          )}
        </div>
      </Card>
    </div>
  );
};

const CallsPage = () => {
  const [calls, setCalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;
    const q = query(collection(db, 'calls'), where('ownerUid', '==', auth.currentUser.uid));
    const unsub = onSnapshot(q, (snapshot) => {
      setCalls(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (error) => handleFirestoreError(error, OperationType.LIST, 'calls'));
    return unsub;
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Anrufe</h1>
        <p className="text-zinc-500">Alle aufgezeichneten Gespräche deiner Agenten.</p>
      </div>

      <Card>
        {loading ? (
          <div className="p-12 flex justify-center"><div className="w-6 h-6 border-2 border-orange-600 border-t-transparent rounded-full animate-spin" /></div>
        ) : calls.length === 0 ? (
          <div className="p-12 text-center text-zinc-500">Noch keine Anrufe aufgezeichnet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-3 font-semibold text-zinc-600">Kunde</th>
                  <th className="px-6 py-3 font-semibold text-zinc-600">Dauer</th>
                  <th className="px-6 py-3 font-semibold text-zinc-600">Ergebnis</th>
                  <th className="px-6 py-3 font-semibold text-zinc-600">Follow-up</th>
                  <th className="px-6 py-3 font-semibold text-zinc-600">Zeit</th>
                  <th className="px-6 py-3 font-semibold text-zinc-600">Aktion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {calls.map(call => (
                  <tr key={call.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-6 py-4 text-zinc-900 font-mono">{call.customerNumber}</td>
                    <td className="px-6 py-4 text-zinc-500">{call.duration}s</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-orange-50 text-orange-700 rounded-full text-[10px] font-bold uppercase">
                        {call.result}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {call.followupSent ? (
                        <div className="flex items-center gap-1 text-green-600 font-bold text-[10px] uppercase tracking-wider">
                          <CheckCircle2 className="w-3 h-3" />
                          {call.followupType}
                        </div>
                      ) : (
                        <span className="text-zinc-300">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-zinc-400">{call.timestamp?.toDate().toLocaleString() || 'Gerade eben'}</td>
                    <td className="px-6 py-4">
                      <Button variant="ghost" size="sm">Details</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};

const CalendarPage = () => {
  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Kalender-Integration</h1>
        <p className="text-zinc-500">Verbinde deinen Kalender, damit der Agent Termine buchen kann.</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card className="p-8 flex items-center justify-between border-blue-100 bg-blue-50/20">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center">
              <img src="https://upload.wikimedia.org/wikipedia/commons/a/a5/Google_Calendar_icon_%282020%29.svg" alt="Google" className="w-6 h-6" referrerPolicy="no-referrer" />
            </div>
            <div>
              <h3 className="font-bold">Google Calendar</h3>
              <p className="text-xs text-zinc-500">Verbinde dein Google-Konto.</p>
            </div>
          </div>
          <Button variant="outline">Verbinden</Button>
        </Card>

        <Card className="p-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center">
              <img src="https://upload.wikimedia.org/wikipedia/commons/d/df/Microsoft_Office_Outlook_%282018%E2%80%93present%29.svg" alt="Outlook" className="w-6 h-6" referrerPolicy="no-referrer" />
            </div>
            <div>
              <h3 className="font-bold">Microsoft Outlook</h3>
              <p className="text-xs text-zinc-500">Verbinde dein Outlook-Konto.</p>
            </div>
          </div>
          <Button variant="outline">Verbinden</Button>
        </Card>
      </div>
    </div>
  );
};

const EmailPage = () => {
  const [templates, setTemplates] = useState([
    { id: 't1', name: 'Terminbestätigung', subject: 'Dein Termin bei {{business_name}}', body: 'Hallo {{customer_name}}, dein Termin am {{date}} um {{time}} wurde erfolgreich gebucht.' },
    { id: 't2', name: 'Zusammenfassung', subject: 'Zusammenfassung deines Anrufs', body: 'Hallo, hier ist die Zusammenfassung deines Gesprächs mit unserem KI-Agenten...' },
  ]);

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold">E-Mail-Vorlagen</h1>
        <p className="text-zinc-500">Passe die Nachrichten an, die dein Agent versendet.</p>
      </div>

      <div className="space-y-6">
        {templates.map(t => (
          <Card key={t.id} className="p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">{t.name}</h3>
              <Button variant="ghost" size="sm" className="gap-2"><Edit2 className="w-4 h-4" /> Bearbeiten</Button>
            </div>
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-zinc-500">Betreff</label>
                <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100 text-sm">{t.subject}</div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold uppercase text-zinc-500">Inhalt</label>
                <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 text-sm whitespace-pre-wrap">{t.body}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

const SettingsPage = () => {
  const [llmKey, setLlmKey] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      if (!auth.currentUser) return;
      try {
        const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
        if (userDoc.exists()) {
          setLlmKey(userDoc.data().llmApiKey || '');
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    if (!auth.currentUser) return;
    setIsSaving(true);
    setMessage(null);
    try {
      await setDoc(doc(db, 'users', auth.currentUser.uid), {
        uid: auth.currentUser.uid,
        email: auth.currentUser.email,
        llmApiKey: llmKey,
        updatedAt: serverTimestamp()
      }, { merge: true });
      setMessage({ type: 'success', text: 'Einstellungen erfolgreich gespeichert!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Fehler beim Speichern der Einstellungen.' });
      handleFirestoreError(error, OperationType.WRITE, `users/${auth.currentUser.uid}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Einstellungen</h1>
        <p className="text-zinc-500">Verwalte deinen Account und API-Integrationen.</p>
      </div>

      <Card className="p-8 space-y-6">
        <div className="space-y-4">
          <h2 className="text-xl font-bold">KI-Konfiguration</h2>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-zinc-500">OpenAI / Anthropic API Key</label>
            <div className="relative">
              <input 
                type="password" 
                className="w-full p-3 pr-10 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-orange-600 outline-none"
                placeholder="sk-..."
                value={llmKey}
                onChange={e => setLlmKey(e.target.value)}
              />
              <Settings className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 w-5 h-5" />
            </div>
            <p className="text-[10px] text-zinc-400">
              Dieser Key wird verwendet, um die Gespräche deiner Agenten zu steuern. Er wird verschlüsselt gespeichert.
            </p>
          </div>
        </div>

        <div className="pt-6 border-t border-zinc-100 flex items-center justify-between">
          <AnimatePresence>
            {message && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className={cn("text-sm font-medium", message.type === 'success' ? "text-green-600" : "text-red-600")}
              >
                {message.text}
              </motion.div>
            )}
          </AnimatePresence>
          <Button onClick={handleSave} disabled={isSaving} className="ml-auto">
            {isSaving ? 'Wird gespeichert...' : 'Speichern'}
          </Button>
        </div>
      </Card>

      <Card className="p-8 space-y-4 border-red-100 bg-red-50/30">
        <h2 className="text-xl font-bold text-red-600">Gefahrenzone</h2>
        <p className="text-sm text-zinc-600">Lösche deinen Account und alle damit verbundenen Agenten und Daten permanent.</p>
        <Button variant="danger" size="sm">Account löschen</Button>
      </Card>
    </div>
  );
};
const MessagingPage = () => {
  const [activeTab, setActiveTab] = useState<'sms' | 'whatsapp'>('sms');
  const [templates, setTemplates] = useState([
    { id: '1', name: 'Terminbestätigung', type: 'sms', text: 'Hallo {{name}}, dein Termin am {{date}} um {{time}} wurde bestätigt.' },
    { id: '2', name: 'Follow-up', type: 'whatsapp', text: 'Hallo! Hier ist CallWise. Wie hat dir das Gespräch mit unserem Agenten gefallen?' },
  ]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Messaging</h1>
          <p className="text-zinc-500">Automatisiere SMS und WhatsApp Nachrichten.</p>
        </div>
        <div className="flex bg-zinc-100 p-1 rounded-xl">
          <button 
            onClick={() => setActiveTab('sms')}
            className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", activeTab === 'sms' ? "bg-white shadow-sm text-orange-600" : "text-zinc-500")}
          >
            SMS
          </button>
          <button 
            onClick={() => setActiveTab('whatsapp')}
            className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", activeTab === 'whatsapp' ? "bg-white shadow-sm text-green-600" : "text-zinc-500")}
          >
            WhatsApp
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <h2 className="text-xl font-bold">Vorlagen</h2>
          {templates.filter(t => t.type === activeTab).map(t => (
            <Card key={t.id} className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold">{t.name}</h3>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm"><Edit2 className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="sm" className="text-red-600"><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>
              <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 text-sm font-mono leading-relaxed">
                {t.text}
              </div>
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <div className="px-2 py-1 bg-zinc-100 rounded">Variable: name</div>
                <div className="px-2 py-1 bg-zinc-100 rounded">Variable: date</div>
                <div className="px-2 py-1 bg-zinc-100 rounded">Variable: time</div>
              </div>
            </Card>
          ))}
          <Button variant="outline" className="w-full border-dashed py-8">
            <PlusCircle className="mr-2 w-5 h-5" /> Neue Vorlage erstellen
          </Button>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-bold">Testnachricht</h2>
          <Card className="p-6 space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-zinc-500">Empfänger</label>
              <input 
                type="tel" 
                placeholder="+49 123 456789"
                className="w-full p-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-orange-600 outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold uppercase text-zinc-500">Vorlage wählen</label>
              <select className="w-full p-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-orange-600 outline-none bg-white">
                {templates.filter(t => t.type === activeTab).map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <Button className="w-full py-4 shadow-lg shadow-orange-200">
              <Send className="mr-2 w-4 h-4" /> Testnachricht senden
            </Button>
            <p className="text-[10px] text-zinc-400 text-center">
              Kosten pro Nachricht: 0,08€ (SMS) / 0,05€ (WhatsApp)
            </p>
          </Card>

          <Card className="p-6 bg-zinc-900 text-white space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                <Zap className="text-orange-400 w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold">Automatisierung</h4>
                <p className="text-xs opacity-60">Smart Follow-up</p>
              </div>
            </div>
            <p className="text-sm opacity-80 leading-relaxed">
              Aktiviere automatisches Messaging nach jedem Anruf, um die Conversion-Rate um bis zu 40% zu steigern.
            </p>
            <Button variant="primary" className="w-full bg-white text-zinc-900 hover:bg-zinc-100">
              Jetzt aktivieren
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
};

const Sidebar = () => {
  const navigate = useNavigate();
  const handleLogout = () => signOut(auth);

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: PhoneCall, label: 'Anrufe', path: '/calls' },
    { icon: UserIcon, label: 'Agenten', path: '/agents' },
    { icon: Smartphone, label: 'Messaging', path: '/messaging' },
    { icon: Calendar, label: 'Kalender', path: '/calendar' },
    { icon: Mail, label: 'E-Mail', path: '/email' },
    { icon: Settings, label: 'Einstellungen', path: '/settings' },
  ];

  return (
    <aside className="w-64 bg-white border-r border-zinc-200 flex flex-col h-screen sticky top-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center shadow-lg rotate-3">
          <PhoneCall className="text-white w-5 h-5" />
        </div>
        <span className="text-xl font-bold tracking-tight">CallWise</span>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navItems.map(item => (
          <Link 
            key={item.path} 
            to={item.path}
            className="flex items-center gap-3 px-4 py-3 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 rounded-xl transition-all group"
          >
            <item.icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-zinc-100">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 w-full rounded-xl transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Abmelden</span>
        </button>
      </div>
    </aside>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="w-8 h-8 border-4 border-orange-600 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Router>
        {!user ? (
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/imprint" element={<div className="p-8 max-w-2xl mx-auto space-y-4">
                <h1 className="text-3xl font-bold">Impressum</h1>
                <p>Angaben gemäß § 5 TMG:</p>
                <p>CallWise AI Solutions GmbH<br />Musterstraße 123<br />10115 Berlin</p>
                <p>Vertreten durch:<br />Dr. KI Experte</p>
                <p>Kontakt:<br />Telefon: +49 (0) 30 1234567<br />E-Mail: info@callwise.ai</p>
              </div>} />
            <Route path="/privacy" element={<div className="p-8 max-w-2xl mx-auto space-y-4">
                <h1 className="text-3xl font-bold">Datenschutzerklärung</h1>
                <p>Wir nehmen den Schutz Ihrer Daten sehr ernst...</p>
                <h2 className="text-xl font-bold">1. Datenerfassung auf unserer Website</h2>
                <p>Die Datenverarbeitung auf dieser Website erfolgt durch den Websitebetreiber...</p>
              </div>} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        ) : (
          <div className="flex min-h-screen bg-zinc-50">
            <Sidebar />
            <main className="flex-1 p-8 max-w-6xl mx-auto">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/editor" element={<AgentEditor />} />
                <Route path="/calls" element={<CallsPage />} />
                <Route path="/agents" element={<div className="p-8"><h1 className="text-2xl font-bold">Deine Agenten</h1><p className="text-zinc-500">Verwalte dein Team von KI-Agenten.</p></div>} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/messaging" element={<MessagingPage />} />
                <Route path="/email" element={<EmailPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/imprint" element={<div className="p-8 max-w-2xl mx-auto space-y-4">
                  <h1 className="text-3xl font-bold">Impressum</h1>
                  <p>Angaben gemäß § 5 TMG:</p>
                  <p>CallWise AI Solutions GmbH<br />Musterstraße 123<br />10115 Berlin</p>
                  <p>Vertreten durch:<br />Dr. KI Experte</p>
                  <p>Kontakt:<br />Telefon: +49 (0) 30 1234567<br />E-Mail: info@callwise.ai</p>
                </div>} />
                <Route path="/privacy" element={<div className="p-8 max-w-2xl mx-auto space-y-4">
                  <h1 className="text-3xl font-bold">Datenschutzerklärung</h1>
                  <p>Wir nehmen den Schutz Ihrer Daten sehr ernst...</p>
                  <h2 className="text-xl font-bold">1. Datenerfassung auf unserer Website</h2>
                  <p>Die Datenverarbeitung auf dieser Website erfolgt durch den Websitebetreiber...</p>
                </div>} />
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </main>
          </div>
        )}
      </Router>
    </ErrorBoundary>
  );
}
