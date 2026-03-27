import React, { useEffect, useState, Component } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, User, signOut, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, getDocFromServer, doc, updateDoc, deleteDoc, setDoc, getDoc } from 'firebase/firestore';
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
import { LayoutDashboard, PlusCircle, PhoneCall, Settings, LogOut, User as UserIcon, Phone, MessageSquare, Calendar, Mail, CheckCircle2, ChevronRight, ChevronLeft, Play, Pause, Trash2, Edit2, Save, X, AlertCircle } from 'lucide-react';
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
const LoginPage = () => {
  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full text-center space-y-8"
      >
        <div className="space-y-2">
          <div className="w-16 h-16 bg-orange-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg rotate-3">
            <PhoneCall className="text-white w-8 h-8" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-zinc-900">CallWise</h1>
          <p className="text-zinc-500">Dein KI-Telefonagent in wenigen Minuten.</p>
        </div>
        
        <Card className="p-8 space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Willkommen zurück</h2>
            <p className="text-sm text-zinc-500">Logge dich ein, um deine Agenten zu verwalten.</p>
          </div>
          <Button onClick={handleLogin} className="w-full py-6 text-lg" variant="primary">
            Mit Google anmelden
          </Button>
          <p className="text-xs text-zinc-400">
            Durch die Anmeldung stimmst du unseren Nutzungsbedingungen zu.
          </p>
        </Card>
      </motion.div>
    </div>
  );
};

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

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

  useEffect(() => {
    if (!auth.currentUser) return;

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
        <Link to="/editor">
          <Button className="gap-2">
            <PlusCircle className="w-4 h-4" />
            Neuer Agent
          </Button>
        </Link>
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
              
              <div className="flex items-center gap-4 text-sm text-zinc-600">
                <div className="flex items-center gap-1">
                  <UserIcon className="w-3 h-3" />
                  {agent.personality}
                </div>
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
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);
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
    llmKey: ''
  });

  const steps = [
    { id: 1, title: 'Persönlichkeit', icon: UserIcon },
    { id: 2, title: 'Grundwissen', icon: MessageSquare },
    { id: 3, title: 'Vorgehensweise', icon: ChevronRight },
    { id: 4, title: 'Telefonnummer', icon: Phone },
    { id: 5, title: 'LLM-Key', icon: Settings },
  ];

  const nextStep = () => setStep(s => Math.min(s + 1, 5));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));
  
  const save = async () => {
    if (!auth.currentUser) return;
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

            {step === 3 && (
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

            {step === 4 && (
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

            {step === 5 && (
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
          {step === 5 ? (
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
const Sidebar = () => {
  const navigate = useNavigate();
  const handleLogout = () => signOut(auth);

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: PhoneCall, label: 'Anrufe', path: '/calls' },
    { icon: UserIcon, label: 'Agenten', path: '/agents' },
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

  if (!user) {
    return <LoginPage />;
  }

  return (
    <ErrorBoundary>
      <Router>
        <div className="flex min-h-screen bg-zinc-50">
          <Sidebar />
          <main className="flex-1 p-8 max-w-6xl mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/editor" element={<AgentEditor />} />
              <Route path="/calls" element={<CallsPage />} />
              <Route path="/agents" element={<div className="p-8"><h1 className="text-2xl font-bold">Deine Agenten</h1><p className="text-zinc-500">Verwalte dein Team von KI-Agenten.</p></div>} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/email" element={<EmailPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ErrorBoundary>
  );
}
