import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, where, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { UserProfile, Enrollment, CourseLevel, Lesson } from './types';
import { 
  Layout, 
  BookOpen, 
  GraduationCap, 
  CheckCircle2, 
  MessageCircle, 
  User as UserIcon, 
  LogOut, 
  ChevronRight, 
  PlayCircle,
  Lock,
  Menu,
  X,
  ArrowRight,
  TrendingUp,
  Award,
  Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setProfile(userDoc.data() as UserProfile);
        } else {
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || '',
            photoURL: firebaseUser.photoURL || '',
            role: 'student',
            createdAt: new Date().toISOString(),
          };
          await setDoc(doc(db, 'users', firebaseUser.uid), newProfile);
          setProfile(newProfile);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const logout = async () => {
    await signOut(auth);
    navigate('/');
  };

  const isAdmin = profile?.role === 'admin' || profile?.email === 'lucasnamuele553@gmail.com';

  const seedLessons = async () => {
    const sampleLessons: Omit<Lesson, 'id'>[] = [
      { title: 'Introdução ao Excel', videoUrl: 'https://www.youtube.com/embed/Vl0hWMeCP_E', level: 'Básico', order: 1, description: 'Conheça a interface e as ferramentas básicas.' },
      { title: 'Fórmulas de Soma e Média', videoUrl: 'https://www.youtube.com/embed/Vl0hWMeCP_E', level: 'Básico', order: 2, description: 'Aprenda a fazer cálculos simples.' },
      { title: 'Tabelas Dinâmicas', videoUrl: 'https://www.youtube.com/embed/Vl0hWMeCP_E', level: 'Intermédio', order: 1, description: 'Organize grandes volumes de dados.' },
      { title: 'PROCV Passo a Passo', videoUrl: 'https://www.youtube.com/embed/Vl0hWMeCP_E', level: 'Intermédio', order: 2, description: 'Domine a função de busca mais usada.' },
      { title: 'Introdução ao VBA', videoUrl: 'https://www.youtube.com/embed/Vl0hWMeCP_E', level: 'Avançado', order: 1, description: 'Comece a automatizar com programação.' },
    ];

    try {
      for (const lesson of sampleLessons) {
        await addDoc(collection(db, 'lessons'), lesson);
      }
      alert('Aulas de exemplo adicionadas com sucesso!');
    } catch (err) {
      console.error('Seed error:', err);
      alert('Erro ao adicionar aulas. Verifique as permissões.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 glass shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="bg-emerald-600 p-2 rounded-lg group-hover:rotate-12 transition-transform">
                <Layout className="text-white w-6 h-6" />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900">
                Lucas <span className="text-emerald-600">Excel</span>
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-slate-600 hover:text-emerald-600 font-medium transition-colors">Início</Link>
              {profile && (
                <Link to="/learning" className="text-slate-600 hover:text-emerald-600 font-medium transition-colors">Área do Aluno</Link>
              )}
              {isAdmin && (
                <button 
                  onClick={seedLessons}
                  className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded hover:bg-slate-200 transition-colors"
                >
                  Seed Lessons
                </button>
              )}
              {profile ? (
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
                    <img src={profile.photoURL} alt="" className="w-6 h-6 rounded-full" referrerPolicy="no-referrer" />
                    <span className="text-sm font-medium text-slate-700">{profile.displayName?.split(' ')[0]}</span>
                  </div>
                  <button onClick={logout} className="text-slate-500 hover:text-red-500 transition-colors">
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <button onClick={login} className="btn-primary flex items-center space-x-2">
                  <UserIcon className="w-4 h-4" />
                  <span>Entrar</span>
                </button>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-slate-600">
                {isMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-t border-slate-100 overflow-hidden"
            >
              <div className="px-4 pt-2 pb-6 space-y-2">
                <Link to="/" onClick={() => setIsMenuOpen(false)} className="block px-3 py-4 text-lg font-medium text-slate-700">Início</Link>
                {profile && (
                  <Link to="/learning" onClick={() => setIsMenuOpen(false)} className="block px-3 py-4 text-lg font-medium text-slate-700">Área do Aluno</Link>
                )}
                <div className="pt-4">
                  {profile ? (
                    <button onClick={logout} className="w-full btn-secondary flex items-center justify-center space-x-2">
                      <LogOut className="w-5 h-5" />
                      <span>Sair</span>
                    </button>
                  ) : (
                    <button onClick={login} className="w-full btn-primary flex items-center justify-center space-x-2">
                      <UserIcon className="w-5 h-5" />
                      <span>Entrar</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Home profile={profile} onLogin={login} />} />
          <Route path="/learning" element={<LearningArea profile={profile} />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div>
              <div className="flex items-center space-x-2 mb-6">
                <Layout className="text-emerald-500 w-6 h-6" />
                <span className="text-xl font-bold">Lucas Namuele</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                Transformando carreiras através do domínio do Excel. Do zero ao avançado com metodologia prática.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-6">Níveis do Curso</h3>
              <ul className="space-y-4 text-slate-400">
                <li>Excel Básico</li>
                <li>Excel Intermédio</li>
                <li>Excel Avançado</li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-6">Contacto</h3>
              <p className="text-slate-400 mb-4">Luanda, Angola</p>
              <p className="text-slate-400">WhatsApp: +244 925 363 137</p>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-slate-800 text-center text-slate-500 text-sm">
            © {new Date().getFullYear()} Lucas Namuele. Todos os direitos reservados.
          </div>
        </div>
      </footer>

      {/* WhatsApp Floating Button */}
      <a
        href="https://wa.me/244925363137"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-8 right-8 bg-green-500 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform z-50 flex items-center justify-center group"
      >
        <MessageCircle className="w-6 h-6" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs group-hover:ml-2 transition-all duration-300 font-medium whitespace-nowrap">
          Falar no WhatsApp
        </span>
      </a>
    </div>
  );
}

// --- Components ---

function Home({ profile, onLogin }: { profile: UserProfile | null; onLogin: () => void }) {
  const [showRegModal, setShowRegModal] = useState(false);
  const [selectedLevel, setSelectedLevel] = useState<CourseLevel | null>(null);

  const handleEnrollClick = (level: CourseLevel) => {
    if (!profile) {
      onLogin();
      return;
    }
    setSelectedLevel(level);
    setShowRegModal(true);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top_right,#ecfdf5,transparent_50%)] -z-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center space-x-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full text-sm font-semibold mb-6">
                <TrendingUp className="w-4 h-4" />
                <span>Aumente suas chances de emprego</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-extrabold text-slate-900 leading-[1.1] mb-8">
                Domine o <span className="text-emerald-600">Excel</span> e Transforme sua Carreira
              </h1>
              <p className="text-xl text-slate-600 mb-10 leading-relaxed max-w-xl">
                Curso completo do básico ao avançado. Aprenda a criar planilhas inteligentes, automatizar tarefas e se destacar no mercado de trabalho.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' })}
                  className="btn-primary text-lg px-8 py-4"
                >
                  Ver Planos do Curso
                </button>
                <a 
                  href="https://wa.me/244925363137" 
                  className="btn-secondary text-lg px-8 py-4 flex items-center justify-center space-x-2"
                >
                  <span>Dúvidas? Fale Conosco</span>
                </a>
              </div>
              <div className="mt-12 flex items-center space-x-8">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <img 
                      key={i} 
                      src={`https://picsum.photos/seed/user${i}/100/100`} 
                      className="w-10 h-10 rounded-full border-2 border-white" 
                      alt="" 
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-500 font-medium">
                  Junte-se a mais de <span className="text-slate-900 font-bold">500+ alunos</span> satisfeitos
                </p>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl shadow-emerald-200 border-8 border-white">
                <img 
                  src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200" 
                  alt="Excel Dashboard" 
                  className="w-full h-auto"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-2xl shadow-xl z-20 border border-slate-100 hidden sm:block">
                <div className="flex items-center space-x-4">
                  <div className="bg-emerald-100 p-3 rounded-xl">
                    <Award className="text-emerald-600 w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Certificado</p>
                    <p className="font-bold text-slate-900">Reconhecido</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-emerald-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-white text-center">
            <div>
              <div className="text-4xl font-bold mb-2">100%</div>
              <div className="text-emerald-100 text-sm uppercase tracking-wider">Prático</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">24/7</div>
              <div className="text-emerald-100 text-sm uppercase tracking-wider">Acesso Vitalício</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">Suporte</div>
              <div className="text-emerald-100 text-sm uppercase tracking-wider">Especializado</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">+50</div>
              <div className="text-emerald-100 text-sm uppercase tracking-wider">Aulas em Vídeo</div>
            </div>
          </div>
        </div>
      </section>

      {/* Courses Section */}
      <section id="courses" className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-5xl font-bold text-slate-900 mb-4">Escolha seu Nível</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Temos o plano ideal para cada etapa do seu aprendizado. Comece hoje mesmo.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <CourseCard 
              level="Básico" 
              price="12.000 Kz" 
              features={['Interface do Excel', 'Fórmulas Básicas', 'Formatação de Células', 'Gráficos Simples']}
              onEnroll={() => handleEnrollClick('Básico')}
            />
            <CourseCard 
              level="Intermédio" 
              price="17.000 Kz" 
              features={['Tabelas Dinâmicas', 'PROCV / PROCH', 'Fórmulas Lógicas', 'Gestão de Dados']}
              isPopular
              onEnroll={() => handleEnrollClick('Intermédio')}
            />
            <CourseCard 
              level="Avançado" 
              price="25.000 Kz" 
              features={['Macros e VBA', 'Dashboards Profissionais', 'Power Query', 'Automação Avançada']}
              onEnroll={() => handleEnrollClick('Avançado')}
            />
          </div>
        </div>
      </section>

      {/* Registration Modal */}
      <AnimatePresence>
        {showRegModal && (
          <RegistrationModal 
            level={selectedLevel!} 
            onClose={() => setShowRegModal(false)}
            profile={profile!}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function CourseCard({ 
  level, 
  price, 
  features, 
  isPopular, 
  onEnroll 
}: { 
  level: CourseLevel; 
  price: string; 
  features: string[]; 
  isPopular?: boolean;
  onEnroll: () => void;
}) {
  return (
    <motion.div
      whileHover={{ y: -10 }}
      className={cn(
        "relative bg-white rounded-3xl p-8 shadow-xl border-2 transition-all",
        isPopular ? "border-emerald-600 scale-105 z-10" : "border-transparent"
      )}
    >
      {isPopular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wider">
          Mais Popular
        </div>
      )}
      <div className="mb-8">
        <h3 className="text-2xl font-bold text-slate-900 mb-2">{level}</h3>
        <div className="flex items-baseline">
          <span className="text-4xl font-extrabold text-slate-900">{price}</span>
          <span className="text-slate-500 ml-2">/ curso</span>
        </div>
      </div>
      <ul className="space-y-4 mb-10">
        {features.map((f, i) => (
          <li key={i} className="flex items-center space-x-3 text-slate-600">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <button 
        onClick={onEnroll}
        className={cn(
          "w-full py-4 rounded-xl font-bold transition-all",
          isPopular ? "bg-emerald-600 text-white hover:bg-emerald-700" : "bg-slate-100 text-slate-900 hover:bg-slate-200"
        )}
      >
        Matricular Agora
      </button>
    </motion.div>
  );
}

function RegistrationModal({ 
  level, 
  onClose, 
  profile 
}: { 
  level: CourseLevel; 
  onClose: () => void;
  profile: UserProfile;
}) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, 'enrollments'), {
        userId: profile.uid,
        level,
        status: 'pending',
        enrolledAt: new Date().toISOString()
      });
      setSuccess(true);
      setTimeout(() => {
        onClose();
        navigate('/learning');
      }, 2000);
    } catch (error) {
      console.error('Enrollment error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl"
      >
        {success ? (
          <div className="text-center py-8">
            <div className="bg-emerald-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-emerald-600" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 mb-2">Pedido Enviado!</h3>
            <p className="text-slate-600">
              Sua solicitação para o nível <strong>{level}</strong> foi recebida. Entraremos em contacto para confirmar o pagamento.
            </p>
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-slate-900">Confirmar Matrícula</h3>
              <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="bg-emerald-50 p-4 rounded-2xl mb-6 border border-emerald-100">
              <p className="text-sm text-emerald-800 font-medium">Nível Selecionado:</p>
              <p className="text-xl font-bold text-emerald-900">{level}</p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nome Completo</label>
                <input 
                  type="text" 
                  defaultValue={profile.displayName} 
                  readOnly 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                <input 
                  type="email" 
                  defaultValue={profile.email} 
                  readOnly 
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-500"
                />
              </div>
              <p className="text-xs text-slate-500 leading-relaxed italic">
                * Ao clicar em confirmar, você solicita a matrícula. O acesso será liberado após a confirmação do pagamento via WhatsApp.
              </p>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full btn-primary py-4 flex items-center justify-center space-x-2"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-white"></div>
                ) : (
                  <>
                    <span>Confirmar e Solicitar</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}

function LearningArea({ profile }: { profile: UserProfile | null }) {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<CourseLevel | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    const q = query(collection(db, 'enrollments'), where('userId', '==', profile.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Enrollment));
      setEnrollments(data);
      if (data.length > 0 && !selectedLevel) {
        const active = data.find(e => e.status === 'active') || data[0];
        setSelectedLevel(active.level);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [profile]);

  useEffect(() => {
    if (!selectedLevel) return;

    const q = query(collection(db, 'lessons'), where('level', '==', selectedLevel));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lesson)).sort((a, b) => a.order - b.order);
      setLessons(data);
      if (data.length > 0) setActiveLesson(data[0]);
    });

    return () => unsubscribe();
  }, [selectedLevel]);

  if (!profile) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <Lock className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Acesso Restrito</h2>
        <p className="text-slate-600">Faça login para acessar sua área de aprendizado.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (enrollments.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4 text-center">
        <GraduationCap className="w-16 h-16 text-emerald-200 mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Nenhuma Matrícula Encontrada</h2>
        <p className="text-slate-600 mb-8 max-w-md">
          Você ainda não se matriculou em nenhum nível. Escolha um plano na página inicial para começar.
        </p>
        <Link to="/" className="btn-primary">Ver Cursos</Link>
      </div>
    );
  }

  const currentEnrollment = enrollments.find(e => e.level === selectedLevel);

  return (
    <div className="bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-80 space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Meus Cursos</h3>
              <div className="space-y-2">
                {enrollments.map((e) => (
                  <button
                    key={e.id}
                    onClick={() => setSelectedLevel(e.level)}
                    className={cn(
                      "w-full flex items-center justify-between p-3 rounded-xl transition-all text-left",
                      selectedLevel === e.level ? "bg-emerald-600 text-white shadow-lg shadow-emerald-100" : "hover:bg-slate-50 text-slate-700"
                    )}
                  >
                    <div className="flex items-center space-x-3">
                      <BookOpen className="w-4 h-4" />
                      <span className="font-semibold">{e.level}</span>
                    </div>
                    {e.status === 'pending' && (
                      <span className={cn(
                        "text-[10px] px-2 py-0.5 rounded-full uppercase font-bold",
                        selectedLevel === e.level ? "bg-emerald-500" : "bg-amber-100 text-amber-700"
                      )}>
                        Pendente
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Aulas</h3>
              {currentEnrollment?.status === 'pending' ? (
                <div className="text-center py-4">
                  <Lock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-500">Aguardando confirmação de pagamento para liberar as aulas.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {lessons.length === 0 ? (
                    <p className="text-sm text-slate-500 italic">Nenhuma aula disponível ainda.</p>
                  ) : (
                    lessons.map((l) => (
                      <button
                        key={l.id}
                        onClick={() => setActiveLesson(l)}
                        className={cn(
                          "w-full flex items-center space-x-3 p-3 rounded-xl transition-all text-left group",
                          activeLesson?.id === l.id ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "hover:bg-slate-50 text-slate-600"
                        )}
                      >
                        <div className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors",
                          activeLesson?.id === l.id ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-400 group-hover:bg-slate-200"
                        )}>
                          {l.order}
                        </div>
                        <span className="text-sm font-medium line-clamp-1">{l.title}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-grow space-y-8">
            {currentEnrollment?.status === 'pending' ? (
              <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100">
                <div className="bg-amber-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <MessageCircle className="w-10 h-10 text-amber-600" />
                </div>
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Pagamento Pendente</h2>
                <p className="text-slate-600 mb-8 max-w-lg mx-auto">
                  Para liberar o seu acesso ao nível <strong>{selectedLevel}</strong>, envie o comprovativo de pagamento para o nosso WhatsApp.
                </p>
                <a href="https://wa.me/244925363137" className="btn-primary inline-flex items-center space-x-2">
                  <MessageCircle className="w-5 h-5" />
                  <span>Enviar Comprovativo</span>
                </a>
              </div>
            ) : activeLesson ? (
              <div className="space-y-6">
                <div className="aspect-video bg-slate-900 rounded-3xl overflow-hidden shadow-2xl relative group">
                  <iframe
                    src={activeLesson.videoUrl}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                  <div className="flex items-center space-x-3 text-emerald-600 font-bold text-sm uppercase tracking-widest mb-2">
                    <PlayCircle className="w-4 h-4" />
                    <span>Aula {activeLesson.order}</span>
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900 mb-4">{activeLesson.title}</h2>
                  <p className="text-slate-600 leading-relaxed">
                    {activeLesson.description || 'Nenhuma descrição disponível para esta aula.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100">
                <PlayCircle className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Selecione uma Aula</h2>
                <p className="text-slate-600">Escolha uma aula na lista ao lado para começar a aprender.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
