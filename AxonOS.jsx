import React, { useState, useEffect } from 'react';
import { AlertCircle, TrendingDown, DollarSign, Calendar, CheckCircle, XCircle, Upload, LogOut, User, Home, CreditCard, Menu, X } from 'lucide-react';

const AxonOS = () => {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isSignup, setIsSignup] = useState(false);
  const [subs, setSubs] = useState([]);
  const [savings, setSavings] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const demoData = [
    { id: 1, name: 'Netflix', amount: 15.99, freq: 'mensuel', cat: 'Divertissement', lastUsed: '2025-01-05', status: 'active', logo: '🎬' },
    { id: 2, name: 'Spotify', amount: 10.99, freq: 'mensuel', cat: 'Musique', lastUsed: '2025-01-07', status: 'active', logo: '🎵' },
    { id: 3, name: 'Basic-Fit', amount: 29.99, freq: 'mensuel', cat: 'Sport', lastUsed: '2024-09-12', status: 'unused', logo: '💪' },
    { id: 4, name: 'Adobe CC', amount: 59.99, freq: 'mensuel', cat: 'Logiciels', lastUsed: '2024-10-20', status: 'suspect', logo: '🎨' },
    { id: 5, name: 'Le Monde', amount: 12.99, freq: 'mensuel', cat: 'Presse', lastUsed: '2024-08-03', status: 'unused', logo: '📰' },
    { id: 6, name: 'Amazon Prime', amount: 6.99, freq: 'mensuel', cat: 'E-commerce', lastUsed: '2025-01-06', status: 'active', logo: '📦' },
    { id: 7, name: 'iCloud', amount: 2.99, freq: 'mensuel', cat: 'Stockage', lastUsed: '2025-01-07', status: 'active', logo: '☁️' },
    { id: 8, name: 'Headspace', amount: 12.99, freq: 'mensuel', cat: 'Bien-être', lastUsed: '2024-07-15', status: 'unused', logo: '🧘' }
  ];

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const r = await window.storage.get('axon_user');
      if (r?.value) {
        const u = JSON.parse(r.value);
        setUser(u);
        loadSubs(u.email);
        setPage('dash');
      }
    } catch (e) {}
  };

  const loadSubs = async (e) => {
    try {
      const r = await window.storage.get(`axon_subs_${e}`);
      if (r?.value) {
        const s = JSON.parse(r.value);
        setSubs(s);
        calcSavings(s);
      }
    } catch (er) {}
  };

  const calcSavings = (s) => {
    const unused = s.filter(x => x.status === 'unused' || x.status === 'suspect');
    setSavings(unused.reduce((sum, x) => sum + x.amount, 0));
  };

  const login = async () => {
    if (!email || !password) return alert('Remplissez tous les champs');
    
    if (email === 'demo@axon.com' && password === 'demo123') {
      const u = { email, name: 'Démo' };
      setUser(u);
      setSubs(demoData);
      calcSavings(demoData);
      await window.storage.set('axon_user', JSON.stringify(u));
      await window.storage.set(`axon_subs_${email}`, JSON.stringify(demoData));
      setPage('dash');
      return;
    }

    try {
      const r = await window.storage.get(`axon_acc_${email}`);
      if (r?.value) {
        const d = JSON.parse(r.value);
        if (d.password === password) {
          setUser({ email, name: d.name });
          loadSubs(email);
          await window.storage.set('axon_user', JSON.stringify({ email, name: d.name }));
          setPage('dash');
        } else alert('Mot de passe incorrect');
      } else alert('Compte non trouvé');
    } catch (e) {
      alert('Erreur connexion');
    }
  };

  const signup = async () => {
    if (!email || !password || !name) return alert('Remplissez tous les champs');
    
    try {
      const e = await window.storage.get(`axon_acc_${email}`);
      if (e) return alert('Email déjà utilisé');
    } catch (er) {}

    await window.storage.set(`axon_acc_${email}`, JSON.stringify({ password, name }));
    setUser({ email, name });
    setSubs([]);
    await window.storage.set('axon_user', JSON.stringify({ email, name }));
    setPage('dash');
  };

  const logout = async () => {
    await window.storage.delete('axon_user');
    setUser(null);
    setSubs([]);
    setSavings(0);
    setPage('login');
  };

  const updateStatus = async (id, status) => {
    const updated = subs.map(s => s.id === id ? { ...s, status } : s);
    setSubs(updated);
    calcSavings(updated);
    await window.storage.set(`axon_subs_${user.email}`, JSON.stringify(updated));
  };

  const statusColor = (s) => {
    if (s === 'active') return 'bg-green-100 text-green-800';
    if (s === 'suspect') return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const statusText = (s) => {
    if (s === 'active') return 'Actif';
    if (s === 'suspect') return 'Suspect';
    return 'Inutilisé';
  };

  if (page === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-pink-600 mb-2">AXON OS</h1>
            <p className="text-gray-600">Votre système d'exploitation de vie</p>
          </div>

          {!isSignup ? (
            <div className="space-y-4">
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 border rounded-lg" placeholder="demo@axon.com" />
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-3 border rounded-lg" placeholder="demo123" />
              <button onClick={login} className="w-full bg-gradient-to-r from-indigo-600 to-pink-600 text-white py-3 rounded-lg font-semibold">Se connecter</button>
              <p className="text-center text-sm text-gray-600">
                Pas de compte ? <button onClick={() => setIsSignup(true)} className="text-indigo-600 font-semibold">Créer un compte</button>
              </p>
              <p className="text-xs text-center text-gray-500">Compte démo : demo@axon.com / demo123</p>
            </div>
          ) : (
            <div className="space-y-4">
              <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full px-4 py-3 border rounded-lg" placeholder="Votre nom" />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3 border rounded-lg" placeholder="Email" />
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-3 border rounded-lg" placeholder="Mot de passe" />
              <button onClick={signup} className="w-full bg-gradient-to-r from-indigo-600 to-pink-600 text-white py-3 rounded-lg font-semibold">Créer mon compte</button>
              <p className="text-center text-sm text-gray-600">
                Déjà un compte ? <button onClick={() => setIsSignup(false)} className="text-indigo-600 font-semibold">Se connecter</button>
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-16 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-pink-600">AXON OS</h1>
          <div className="hidden md:flex items-center gap-4">
            <span className="text-sm text-gray-600">Bonjour, {user?.name}</span>
            <button onClick={logout} className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-lg">
              <LogOut size={18} />
            </button>
          </div>
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden">
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-b p-4 space-y-2">
          <button onClick={() => { setPage('dash'); setMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-100 rounded-lg">
            <Home size={20} /> Dashboard
          </button>
          <button onClick={() => { setPage('subs'); setMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-100 rounded-lg">
            <CreditCard size={20} /> Abonnements
          </button>
          <button onClick={() => { setPage('reco'); setMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-100 rounded-lg">
            <TrendingDown size={20} /> Recommandations
          </button>
          <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-gray-100 rounded-lg">
            <LogOut size={20} /> Déconnexion
          </button>
        </div>
      )}

      <div className="flex">
        {/* Sidebar Desktop */}
        <aside className="hidden md:block w-64 bg-white border-r min-h-screen">
          <nav className="p-4 space-y-2">
            <button onClick={() => setPage('dash')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${page === 'dash' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-gray-100'}`}>
              <Home size={20} /> Dashboard
            </button>
            <button onClick={() => setPage('subs')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${page === 'subs' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-gray-100'}`}>
              <CreditCard size={20} /> Abonnements
            </button>
            <button onClick={() => setPage('reco')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${page === 'reco' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-gray-100'}`}>
              <TrendingDown size={20} /> Recommandations
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8">
          {page === 'dash' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold mb-2">Dashboard</h2>
                <p className="text-gray-600">Vue d'ensemble de vos économies potentielles</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-sm p-6 border">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-green-100 rounded-lg">
                      <DollarSign className="text-green-600" size={24} />
                    </div>
                    <span className="text-sm font-medium text-green-600">+{savings.toFixed(2)}€</span>
                  </div>
                  <h3 className="text-2xl font-bold">{savings.toFixed(2)}€</h3>
                  <p className="text-sm text-gray-600">Économies potentielles/mois</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6 border">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-blue-100 rounded-lg">
                      <CreditCard className="text-blue-600" size={24} />
                    </div>
                    <span className="text-sm font-medium text-blue-600">{subs.length}</span>
                  </div>
                  <h3 className="text-2xl font-bold">{subs.length}</h3>
                  <p className="text-sm text-gray-600">Abonnements détectés</p>
                </div>

                <div className="bg-white rounded-xl shadow-sm p-6 border">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 bg-red-100 rounded-lg">
                      <AlertCircle className="text-red-600" size={24} />
                    </div>
                    <span className="text-sm font-medium text-red-600">Action</span>
                  </div>
                  <h3 className="text-2xl font-bold">{subs.filter(s => s.status !== 'active').length}</h3>
                  <p className="text-sm text-gray-600">Abonnements suspects</p>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border p-6">
                <h3 className="text-xl font-bold mb-4">Abonnements à vérifier</h3>
                <div className="space-y-3">
                  {subs.filter(s => s.status !== 'active').map(sub => (
                    <div key={sub.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{sub.logo}</span>
                        <div>
                          <p className="font-semibold">{sub.name}</p>
                          <p className="text-sm text-gray-600">Dernier usage : {sub.lastUsed}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{sub.amount}€/mois</p>
                        <span className={`text-xs px-2 py-1 rounded-full ${statusColor(sub.status)}`}>
                          {statusText(sub.status)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {page === 'subs' && (
            <div className="space-y-6">
              <h2 className="text-3xl font-bold">Mes Abonnements</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subs.map(sub => (
                  <div key={sub.id} className="bg-white rounded-xl shadow-sm border p-6">
                    <div className="flex items-start justify-between mb-4">
                      <span className="text-4xl">{sub.logo}</span>
                      <span className={`text-xs px-3 py-1 rounded-full ${statusColor(sub.status)}`}>
                        {statusText(sub.status)}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold mb-2">{sub.name}</h3>
                    <p className="text-sm text-gray-600 mb-4">{sub.cat}</p>
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-2xl font-bold">{sub.amount}€</p>
                        <p className="text-sm text-gray-600">par mois</p>
                      </div>
                      <div className="text-right text-sm text-gray-500">{sub.lastUsed}</div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => updateStatus(sub.id, 'active')} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-sm">
                        <CheckCircle size={16} /> Garder
                      </button>
                      <button onClick={() => updateStatus(sub.id, 'unused')} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 text-sm">
                        <XCircle size={16} /> Résilier
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {page === 'reco' && (
            <div className="space-y-6">
              <h2 className="text-3xl font-bold">Recommandations</h2>
              <div className="space-y-4">
                {subs.filter(s => s.status !== 'active').map((sub, i) => (
                  <div key={sub.id} className="bg-white rounded-xl shadow-sm border p-6">
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-red-100 rounded-lg">
                        <span className="text-2xl">{sub.logo}</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold mb-2">{sub.name}</h3>
                        <p className="text-gray-600 mb-4">Non utilisé depuis {new Date().getFullYear() - new Date(sub.lastUsed).getFullYear() > 0 ? 'plus d\'un an' : 'plusieurs mois'}</p>
                        <div className="flex items-center gap-4 mb-4">
                          <div className="flex items-center gap-2">
                            <DollarSign size={20} className="text-green-600" />
                            <span className="font-bold text-lg">{sub.amount}€/mois économisés</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar size={20} className="text-blue-600" />
                            <span className="text-gray-600">{(sub.amount * 12).toFixed(2)}€/an</span>
                          </div>
                        </div>
                        <button onClick={() => updateStatus(sub.id, 'unused')} className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-pink-600 text-white rounded-lg font-semibold hover:opacity-90">
                          Résilier maintenant
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AxonOS;