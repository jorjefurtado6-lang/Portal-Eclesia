/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import { 
  UserRole, 
  Parish, 
  NewsArticle, 
  AdSpot, 
  AsaasSubscription, 
  AsaasPayment 
} from './types';
import { 
  MapPin, 
  Users, 
  BookOpen, 
  PlusCircle, 
  Check, 
  X, 
  DollarSign, 
  BarChart3, 
  FileText, 
  Calendar, 
  Clock, 
  Sparkles, 
  ExternalLink,
  ChevronRight,
  User,
  ShieldAlert,
  Search,
  CheckCircle,
  TrendingUp,
  Image as ImageIcon,
  Tag,
  Loader2,
  BellRing
} from 'lucide-react';

export default function App() {
  // Authentication Role Simulator
  const [currentRole, setCurrentRole] = useState<UserRole>('usuario_comum');
  const [currentTab, setCurrentTab] = useState<'news' | 'directory' | 'liturgia' | 'asaas' | 'dashboard'>('news');

  // Database States
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [parishes, setParishes] = useState<Parish[]>([]);
  const [ads, setAds] = useState<AdSpot[]>([]);
  const [subscriptions, setSubscriptions] = useState<AsaasSubscription[]>([]);

  // Filtering & Geolocation State
  const [newsFilterCategory, setNewsFilterCategory] = useState<string>('all');
  const [parishQuery, setParishQuery] = useState<string>('');
  const [parishTypeFilter, setParishTypeFilter] = useState<string>('');
  const [simulatedLat, setSimulatedLat] = useState<number | null>(null);
  const [simulatedLng, setSimulatedLng] = useState<number | null>(null);
  const [cityNamePlaceholder, setCityNamePlaceholder] = useState<string>('Sem localização simulada');

  // Liturgy of the day (Gemini) State
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [liturgiaData, setLiturgiaData] = useState<{
    santoNome: string;
    santoBiografia: string;
    liturgiaEvangelhoRef: string;
    liturgiaEvangelhoTexto: string;
    liturgiaReflexao: string;
    source: string;
  } | null>(null);
  const [loadingLiturgia, setLoadingLiturgia] = useState(false);

  // Active overlays / Selected item detail states
  const [selectedParish, setSelectedParish] = useState<Parish | null>(null);
  const [parishManagementError, setParishManagementError] = useState<string | null>(null);

  // Form inputs for creation states
  // 1. News Form
  const [newNewsTitle, setNewNewsTitle] = useState('');
  const [newNewsSubtitle, setNewNewsSubtitle] = useState('');
  const [newNewsContent, setNewNewsContent] = useState('');
  const [newNewsCategory, setNewNewsCategory] = useState<'noticias' | 'liturgia' | 'doutrina' | 'eventos' | 'diocesano' | 'paroquial'>('noticias');
  const [newNewsTags, setNewNewsTags] = useState('');
  const [newNewsDioceseId, setNewNewsDioceseId] = useState('');
  const [newNewsParishId, setNewNewsParishId] = useState('');
  const [newsSuccessMsg, setNewsSuccessMsg] = useState('');

  // 2. Parishes CRUD Forms
  const [newParishName, setNewParishName] = useState('');
  const [newParishType, setNewParishType] = useState<'diocese' | 'paroquia' | 'comunidade' | 'seminario' | 'congregacao'>('paroquia');
  const [newParishCity, setNewParishCity] = useState('');
  const [newParishState, setNewParishState] = useState('SP');
  const [newParishAddress, setNewParishAddress] = useState('');
  const [newParishPhone, setNewParishPhone] = useState('');
  const [newParishEmail, setNewParishEmail] = useState('');
  const [newParishPastor, setNewParishPastor] = useState('');
  const [newParishAbout, setNewParishAbout] = useState('');
  const [newParishSuccessMessage, setNewParishSuccessMessage] = useState('');
  const [newParishPatronSaint, setNewParishPatronSaint] = useState('');
  const [newParishWhatsapp, setNewParishWhatsapp] = useState('');
  const [newParishSiteUrl, setNewParishSiteUrl] = useState('');
  const [newParishBishop, setNewParishBishop] = useState('');
  const [newParishConfessionTimes, setNewParishConfessionTimes] = useState('');

  // 3. Ad Spot Form
  const [newAdTitle, setNewAdTitle] = useState('');
  const [newAdPosition, setNewAdPosition] = useState<'national_top' | 'regional_sidebar' | 'parish_footer'>('national_top');
  const [newAdCompanyName, setNewAdCompanyName] = useState('');
  const [newAdImageUrl, setNewAdImageUrl] = useState('');
  const [newAdLinkUrl, setNewAdLinkUrl] = useState('');
  const [newAdDioceseId, setNewAdDioceseId] = useState('');
  const [newAdParishId, setNewAdParishId] = useState('');
  const [adSuccessMessage, setAdSuccessMessage] = useState('');

  // 4. Asaas Sandbox Order Form
  const [asaasParishId, setAsaasParishId] = useState('');
  const [asaasTier, setAsaasTier] = useState<'free' | 'premium'>('premium');
  const [asaasMethod, setAsaasMethod] = useState<'PIX' | 'CREDIT_CARD' | 'BOLETO'>('PIX');
  const [checkoutSubscription, setCheckoutSubscription] = useState<AsaasSubscription | null>(null);

  // Edit fields for active parish
  const [editMassTimeText, setEditMassTimeText] = useState('');
  const [editEventTitle, setEditEventTitle] = useState('');
  const [editEventDate, setEditEventDate] = useState('');
  const [editEventTime, setEditEventTime] = useState('');
  const [editEventDesc, setEditEventDesc] = useState('');
  const [newsErrorMsg, setNewsErrorMsg] = useState('');
  const [eventErrorMsg, setEventErrorMsg] = useState('');

  // Initial Boot Data Loading
  useEffect(() => {
    fetchNews();
    fetchParishes();
    fetchAds();
    fetchSubscriptions();
  }, [simulatedLat, simulatedLng, parishTypeFilter, parishQuery]);

  // Load Liturgia dynamically on date shift
  useEffect(() => {
    fetchLiturgia(selectedDate);
  }, [selectedDate]);

  // Actions Fetchers
  const fetchNews = async () => {
    try {
      let url = '/api/news';
      // If user common, we strictly request approved: true
      if (currentRole === 'usuario_comum' || currentRole === 'assinante_premium') {
        url += '?approved=true';
      }
      const res = await fetch(url);
      const data = await res.json();
      setNews(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchParishes = async () => {
    try {
      let url = `/api/parishes?query=${encodeURIComponent(parishQuery)}`;
      if (parishTypeFilter) {
        url += `&type=${parishTypeFilter}`;
      }
      if (simulatedLat && simulatedLng) {
        url += `&lat=${simulatedLat}&lng=${simulatedLng}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      setParishes(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAds = async () => {
    try {
      const res = await fetch('/api/ads');
      const data = await res.json();
      setAds(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSubscriptions = async () => {
    try {
      const res = await fetch('/api/billing/subscriptions');
      const data = await res.json();
      setSubscriptions(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLiturgia = async (date: string) => {
    setLoadingLiturgia(true);
    try {
      const res = await fetch(`/api/liturgia-santo?date=${date}`);
      const data = await res.json();
      setLiturgiaData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingLiturgia(false);
    }
  };

  // Simulated GPS Positioning triggers
  const handleSimulateGPS = (city: 'SaoPaulo' | 'Rio' | 'Clear') => {
    if (city === 'SaoPaulo') {
      setSimulatedLat(-23.5489);
      setSimulatedLng(-46.6388);
      setCityNamePlaceholder("Centro Cívico de São Paulo (Praça da Sé/Estação)");
    } else if (city === 'Rio') {
      setSimulatedLat(-22.9068);
      setSimulatedLng(-43.1729);
      setCityNamePlaceholder("Arquinovela Central, Rio de Janeiro (Av. Chile)");
    } else {
      setSimulatedLat(null);
      setSimulatedLng(null);
      setCityNamePlaceholder("Sem localização simulada");
    }
  };

  // Submit methods
  const handleCreateNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNewsTitle.trim() || !newNewsContent.trim()) return;

    // Automatically assign approved state based on permission
    // Editors / administrators approve right away. Redators write drafts.
    const isApproved = (currentRole === 'admin' || currentRole === 'editor_nacional');

    try {
      setNewsErrorMsg('');
      setNewsSuccessMsg('');
      const payload = {
        title: newNewsTitle,
        subtitle: newNewsSubtitle,
        content: newNewsContent,
        category: newNewsCategory,
        tags: newNewsTags.split(',').map(t => t.trim()).filter(t => t !== ''),
        author: getAuthorNameForRole(),
        approved: isApproved,
        dioceseId: newNewsDioceseId || undefined,
        parishId: newNewsParishId || undefined
      };

      const res = await fetch('/api/news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setNewNewsTitle('');
        setNewNewsSubtitle('');
        setNewNewsContent('');
        setNewNewsTags('');
        setNewNewsDioceseId('');
        setNewNewsParishId('');
        setNewsSuccessMsg(isApproved ? "Notícia publicada instantaneamente!" : "Rascunho enviado para aprovação dos Editores!");
        fetchNews();
        setTimeout(() => setNewsSuccessMsg(''), 6000);
      } else {
        const errData = await res.json();
        setNewsErrorMsg(errData.error || "Erro ao processar publicação.");
        setTimeout(() => setNewsErrorMsg(''), 8000);
      }
    } catch (err) {
      console.error(err);
      setNewsErrorMsg("Falha crítica ao tentar comunicar com o gateway de notícias.");
    }
  };

  const handleApproveNews = async (id: string) => {
    try {
      const res = await fetch(`/api/news/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approved: true })
      });
      if (res.ok) {
        fetchNews();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleIncrementNewsMetrics = async (id: string, type: 'view' | 'click') => {
    try {
      await fetch(`/api/news/${id}/action`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
      fetchNews();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateParish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newParishName.trim() || !newParishCity.trim()) return;

    try {
      const payload = {
        name: newParishName,
        type: newParishType,
        city: newParishCity,
        state: newParishState,
        address: newParishAddress,
        phone: newParishPhone,
        email: newParishEmail,
        pastor: newParishPastor,
        about: newParishAbout,
        patronSaint: newParishPatronSaint,
        whatsapp: newParishWhatsapp,
        siteUrl: newParishSiteUrl,
        bishop: newParishBishop,
        confessionTimes: newParishConfessionTimes.split(',').map(c => c.trim()).filter(c => c !== ''),
        subscriptionTier: 'free',
        subscriptionActive: false
      };

      const res = await fetch('/api/parishes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setNewParishName('');
        setNewParishCity('');
        setNewParishAddress('');
        setNewParishPhone('');
        setNewParishEmail('');
        setNewParishPastor('');
        setNewParishAbout('');
        setNewParishPatronSaint('');
        setNewParishWhatsapp('');
        setNewParishSiteUrl('');
        setNewParishBishop('');
        setNewParishConfessionTimes('');
        setNewParishSuccessMessage("Templo / Regional adicionado com sucesso ao diretório!");
        fetchParishes();
        setTimeout(() => setNewParishSuccessMessage(''), 4000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddMassTime = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParish || !editMassTimeText.trim()) return;

    try {
      const res = await fetch(`/api/parishes/${selectedParish.id}/mass`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ massTime: editMassTimeText })
      });

      if (res.ok) {
        setEditMassTimeText('');
        // Reload details
        const updatedRes = await fetch(`/api/parishes`);
        const list: Parish[] = await updatedRes.json();
        const currentRefreshed = list.find(p => p.id === selectedParish.id);
        if (currentRefreshed) setSelectedParish(currentRefreshed);
        fetchParishes();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMassTime = async (index: number) => {
    if (!selectedParish) return;
    try {
      const res = await fetch(`/api/parishes/${selectedParish.id}/mass?index=${index}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        const updatedRes = await fetch(`/api/parishes`);
        const list: Parish[] = await updatedRes.json();
        const currentRefreshed = list.find(p => p.id === selectedParish.id);
        if (currentRefreshed) setSelectedParish(currentRefreshed);
        fetchParishes();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddLocalEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParish || !editEventTitle.trim()) return;

    try {
      setEventErrorMsg('');
      const res = await fetch(`/api/parishes/${selectedParish.id}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editEventTitle,
          date: editEventDate,
          time: editEventTime,
          description: editEventDesc
        })
      });

      if (res.ok) {
        setEditEventTitle('');
        setEditEventDate('');
        setEditEventTime('');
        setEditEventDesc('');
        
        const updatedRes = await fetch(`/api/parishes`);
        const list: Parish[] = await updatedRes.json();
        const currentRefreshed = list.find(p => p.id === selectedParish.id);
        if (currentRefreshed) setSelectedParish(currentRefreshed);
        fetchParishes();
      } else {
        const errData = await res.json();
        setEventErrorMsg(errData.error || "Erro ao adicionar evento.");
        setTimeout(() => setEventErrorMsg(''), 8000);
      }
    } catch (err) {
      console.error(err);
      setEventErrorMsg("Erro ao salvar o evento.");
    }
  };

  const handleLaunchAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdTitle.trim() || !newAdCompanyName.trim()) return;

    try {
      const payload = {
        title: newAdTitle,
        position: newAdPosition,
        companyName: newAdCompanyName,
        imageUrl: newAdImageUrl || undefined,
        linkUrl: newAdLinkUrl || undefined,
        dioceseId: newAdDioceseId || undefined,
        parishId: newAdParishId || undefined
      };

      const res = await fetch('/api/ads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setNewAdTitle('');
        setNewAdCompanyName('');
        setNewAdImageUrl('');
        setNewAdLinkUrl('');
        setNewAdDioceseId('');
        setNewAdParishId('');
        setAdSuccessMessage("Campanha publicitária nacional/regional configurada no AdServer!");
        fetchAds();
        setTimeout(() => setAdSuccessMessage(''), 4000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerAsaasCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!asaasParishId) {
      alert("Selecione um templo para licenciar.");
      return;
    }

    const value = asaasTier === 'premium' ? 150.00 : 490.00;
    try {
      const res = await fetch('/api/billing/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          parishId: asaasParishId,
          value,
          cycle: asaasTier === 'premium' ? 'MENSAL' : 'ANUAL',
          paymentMethod: asaasMethod
        })
      });

      if (res.ok) {
        const data = await res.json();
        setCheckoutSubscription(data.subscription);
        fetchSubscriptions();
        fetchParishes();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSimulatePaymentConfirmation = async (subId: string, payId: string) => {
    try {
      const res = await fetch('/api/billing/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subId, payId })
      });

      if (res.ok) {
        setCheckoutSubscription(null);
        fetchSubscriptions();
        fetchParishes();
        alert("Excelente! Cobrança confirmada pelo Asaas. Benefícios premium ativos para a paróquia no Diretório.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Helper getters
  const getAuthorNameForRole = () => {
    if (currentRole === 'admin') return 'Administrador Geral';
    if (currentRole === 'editor_nacional') return 'Assessor Nacional da CNBB';
    if (currentRole === 'editor_diocesano') return 'Secretaria da Diocese de São Paulo';
    if (currentRole === 'editor_paroquial') return 'Coordenação Consolação';
    if (currentRole === 'redator') return 'Guilherme Silva (Colaborador)';
    return 'Rede de Comunicação';
  };

  const getRoleBadge = (role: UserRole) => {
    const map: Record<UserRole, string> = {
      admin: "bg-rose-900 text-stone-100",
      editor_nacional: "bg-amber-700 text-stone-100",
      editor_diocesano: "bg-purple-800 text-stone-100",
      editor_paroquial: "bg-emerald-800 text-stone-100",
      redator: "bg-sky-800 text-stone-100",
      assinante_premium: "bg-yellow-700 text-neutral-900",
      usuario_comum: "bg-stone-200 text-stone-700"
    };
    return map[role] || "bg-stone-500";
  };

  const getRoleLabelPt = (role: UserRole) => {
    const map: Record<UserRole, string> = {
      admin: "Administrador Geral (Ecclesia)",
      editor_nacional: "Editor Geral Nacional",
      editor_diocesano: "Gestor Técnico Diocesano",
      editor_paroquial: "Editor de Paróquia Local",
      redator: "Redator Voluntário",
      assinante_premium: "Filiado Premium",
      usuario_comum: "Fiel / Leitor"
    };
    return map[role];
  };

  return (
    <div className="bg-slate-50 min-h-screen flex flex-col font-sans text-slate-900 antialiased" id="app_root">
      
      {/* Top Banner simulation alert */}
      <div className="bg-slate-900 text-slate-100 text-xs py-2 px-4 flex flex-col sm:flex-row items-center justify-between border-b border-white/10 gap-2">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-medium">
            <strong>Ambiente de Demonstração Interativo:</strong> Portal Integrado com Express + Banco de Dados Local Simulado + GPT-3.5/Gemini-3.5 Inteligência Artificial.
          </span>
        </div>
        <div className="flex gap-4">
          <span className="opacity-70 text-[11px]">Banco de dados: <strong className="text-yellow-400">Em Memória Ativo</strong></span>
          <span className="opacity-70 text-[11px]">Local: <strong className="text-blue-400">São Paulo-SP, BR</strong></span>
        </div>
      </div>

      {/* Main Specialized Header */}
      <Header 
        currentRole={currentRole} 
        onChangeRole={(role) => {
          setCurrentRole(role);
          // Auto route tab to see appropriate tools
          if (role === 'redator' || role === 'editor_nacional') {
            setCurrentTab('news');
          }
        }} 
        currentTab={currentTab} 
        onChangeTab={setCurrentTab} 
      />

      {/* Main Grid View Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">

        {/* National Top Advertising Bar */}
        {ads.find(a => a.position === 'national_top') && (
          <div className="mb-6 bg-amber-500/5 border border-stone-200 rounded-xl overflow-hidden shadow-sm flex items-center justify-between p-4" id="national_top_ad">
            <div className="flex items-center gap-4">
              <span className="bg-red-800 text-stone-100 font-sans text-[10px] font-bold px-2 py-1 rounded tracking-wider uppercase">Publicidade Nacional</span>
              <div>
                <h4 className="font-serif font-bold text-stone-800 text-sm hover:underline cursor-pointer">
                  {ads.find(a => a.position === 'national_top')?.title}
                </h4>
                <p className="text-xs text-stone-500">Oferecido por: <strong>{ads.find(a => a.position === 'national_top')?.companyName}</strong></p>
              </div>
            </div>
            <a 
              href={ads.find(a => a.position === 'national_top')?.linkUrl} 
              target="_blank" 
              rel="noreferrer"
              onClick={() => ads.find(a => a.position === 'national_top') && handleIncrementNewsMetrics(ads.find(a => a.position === 'national_top')!.id, 'click')}
              className="text-xs font-semibold bg-red-800 hover:bg-red-950 text-white px-4 py-2 rounded-lg flex items-center gap-1 cursor-pointer transition-all"
            >
              Visitar Editora <ExternalLink size={12} />
            </a>
          </div>
        )}

        {/* TAB 1: NEWS PORTAL (ESTILO G1) */}
        {currentTab === 'news' && (
          <div className="space-y-6" id="news_tab_container">
            
            {/* Top G1 highlight structure */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Highlight featured block */}
              <div className="lg:col-span-8">
                {news.length > 0 ? (
                  <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-md group hover:shadow-lg transition-all">
                    <div className="h-96 w-full relative bg-slate-900 flex flex-col justify-end p-8 text-white">
                      
                      {/* Stylized background fallback decoration representing sacred temple light */}
                      <div className="absolute inset-0 bg-cover bg-center opacity-40 mix-blend-overlay transition-all duration-500 group-hover:scale-105" style={{ backgroundImage: `url('${news[0].imageUrl || 'https://images.unsplash.com/photo-1548625361-155deee223d0?auto=format&fit=crop&q=80&w=1200'}')` }}></div>
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent"></div>
                      
                      <div className="relative z-10 space-y-3">
                        <span className="bg-red-800 text-stone-100 font-sans text-xs font-bold px-3 py-1 rounded w-fit uppercase tracking-wider">
                          DESTAQUE NACIONAL DA IGREJA
                        </span>
                        <h2 className="text-3xl font-serif font-bold tracking-tight text-white leading-tight cursor-pointer hover:text-red-300 transition-colors"
                            onClick={() => handleIncrementNewsMetrics(news[0].id, 'click')}>
                          {news[0].title}
                        </h2>
                        <p className="text-stone-200 text-sm font-sans line-clamp-3 max-w-2xl">
                          {news[0].subtitle}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-stone-300 pt-2 border-t border-white/20">
                          <span>Autor: <strong>{news[0].author}</strong></span>
                          <span>•</span>
                          <span>Publicado: {news[0].date}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">👁️ {news[0].views} Leituras</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Read full content collapsed for the design layout option */}
                    <div className="p-6 bg-stone-50/70 border-t border-stone-100">
                      <p className="text-stone-700 text-sm leading-relaxed mb-4 whitespace-pre-line">{news[0].content}</p>
                      <div className="flex flex-wrap gap-2">
                        {news[0].tags.map((tag, i) => (
                          <span key={i} className="text-xs bg-stone-200 text-stone-700 px-2.5 py-1 rounded-full">#{tag}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-12 text-center bg-white border border-stone-200 rounded-2xl text-stone-500">
                    Nenhuma notícia ativa encontrada para exibição.
                  </div>
                )}
              </div>

              {/* Sidebar Liturgia widget & fast contact */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Liturgy Daily Snapshot */}
                <div className="bg-stone-900 text-stone-100 border border-stone-800 rounded-2xl p-5 shadow-md">
                  <div className="flex justify-between items-center mb-4 pb-2 border-b border-stone-800">
                    <h3 className="text-xs font-sans font-bold uppercase tracking-widest text-amber-500">Minuto Litúrgico</h3>
                    <span className="text-[11px] font-sans font-semibold bg-stone-800 px-2.5 py-0.5 rounded text-stone-300">Hoje</span>
                  </div>
                  {liturgiaData ? (
                    <div className="space-y-4">
                      <div className="bg-stone-800/60 p-3.5 rounded-lg border-l-4 border-amber-500">
                        <h4 className="text-xs uppercase font-sans font-bold text-amber-400">Padroeiro Celebrado</h4>
                        <p className="font-serif text-sm font-bold text-stone-100">{liturgiaData.santoNome}</p>
                        <p className="text-[11px] text-stone-400 font-sans line-clamp-3 mt-1 leading-snug">{liturgiaData.santoBiografia}</p>
                      </div>
                      
                      <div className="text-stone-300 font-serif text-xs italic leading-relaxed">
                        &ldquo;{liturgiaData.liturgiaEvangelhoTexto.slice(0, 150)}...&rdquo;
                      </div>
                      <div className="text-[10px] text-stone-550 uppercase tracking-widest font-sans font-bold text-amber-550">
                        Evangelho: {liturgiaData.liturgiaEvangelhoRef}
                      </div>

                      <button 
                        onClick={() => setCurrentTab('liturgia')}
                        className="w-full text-center text-xs text-amber-400 font-semibold hover:underline flex items-center justify-center gap-1 py-1 cursor-pointer"
                      >
                        Estudo Completo da Liturgia <ChevronRight size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 justify-center py-8 text-xs text-stone-400">
                      <Loader2 className="animate-spin" size={16} /> Carregando liturgia...
                    </div>
                  )}
                </div>

                {/* Simulated Region Regional ad banner */}
                <div className="bg-gradient-to-br from-red-950 to-stone-900 text-stone-150 rounded-2xl p-5 border border-red-900/30 shadow-sm relative overflow-hidden">
                  <span className="absolute -top-6 -right-6 text-9.5xl font-serif text-stone-100/5 rotate-12">✝</span>
                  <div className="relative z-10 space-y-4">
                    <span className="text-[9px] font-bold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded">Patrocinador Diocesano</span>
                    
                    {ads.find(a => a.position === 'regional_sidebar') ? (
                      <div className="space-y-2">
                        <h5 className="font-serif font-bold text-sm text-stone-100">{ads.find(a => a.position === 'regional_sidebar')?.title}</h5>
                        <p className="text-xs text-stone-300">Oferecido por: <strong>{ads.find(a => a.position === 'regional_sidebar')?.companyName}</strong></p>
                        <a 
                          href={ads.find(a => a.position === 'regional_sidebar')?.linkUrl} 
                          target="_blank" 
                          rel="noreferrer"
                          className="text-xs text-amber-400 hover:underline block font-semibold"
                        >
                          Ver Descontos Exclusivos →
                        </a>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <h5 className="font-serif font-bold text-sm text-stone-100">Livraria e Artigos Religiosos</h5>
                        <p className="text-xs text-stone-300">Espaço de anúncios regional para dioceses filiadas premium.</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </div>

            {/* News Lists Categorized Grid (The Core Portal Feed) */}
            <div className="border-t border-stone-200 pt-8" id="portal_g1_feed">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-2xl font-serif font-bold text-stone-950 flex items-center gap-2">
                    Notícias da Igreja Nacional e Regional
                  </h3>
                  <p className="text-xs text-stone-500">Últimos comunicados episcopais, sínodos e notícias paroquiais</p>
                </div>

                {/* News category selection filter group */}
                <div className="flex flex-wrap gap-1 bg-stone-150 rounded-lg p-1 border border-stone-200">
                  {['all', 'noticias', 'liturgia', 'diocesano', 'paroquial', 'doutrina'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setNewsFilterCategory(cat)}
                      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        newsFilterCategory === cat 
                          ? 'bg-white text-stone-900 shadow-sm' 
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {cat === 'all' ? 'Tudo' : cat.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Grid content */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {news
                  .filter(article => {
                    if (newsFilterCategory === 'all') return true;
                    return article.category === newsFilterCategory;
                  })
                  .slice(1) // Avoid duplicating main highlight
                  .map((article) => (
                    <div 
                      key={article.id} 
                      className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
                      onClick={() => handleIncrementNewsMetrics(article.id, 'view')}
                    >
                      {article.imageUrl && (
                        <div className="h-48 w-full overflow-hidden relative border-b border-stone-100 bg-stone-100 shrink-0">
                          <img 
                            src={article.imageUrl} 
                            alt={article.title} 
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                          />
                        </div>
                      )}
                      
                      <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-sans font-bold text-red-800 uppercase tracking-wider bg-red-100/60 px-2 py-0.5 rounded">
                              {article.category}
                            </span>
                            <span className="text-xs text-stone-400">{article.date}</span>
                          </div>
                          <h4 className="font-serif font-bold text-stone-900 hover:text-red-800 transition-colors text-base line-clamp-2 cursor-pointer leading-snug"
                              onClick={() => handleIncrementNewsMetrics(article.id, 'click')}>
                            {article.title}
                          </h4>
                          <p className="text-xs text-stone-500 line-clamp-3 leading-relaxed">
                            {article.subtitle || article.content}
                          </p>
                        </div>
                      </div>

                      <div className="p-4 bg-stone-50 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                        <span>Por: <strong>{article.author}</strong></span>
                        <div className="flex items-center gap-2">
                          <span>👁️ {article.views}</span>
                          <span>🖱️ {article.clicks}</span>
                        </div>
                      </div>
                    </div>
                  ))}

                {/* Drafts block strictly visible for national moderator or owner */}
                {(currentRole === 'admin' || currentRole === 'editor_nacional') && (
                  <div className="col-span-full bg-amber-500/5 border border-dashed border-amber-500/40 rounded-xl p-5 space-y-4">
                    <h4 className="text-amber-800 font-sans font-bold text-sm tracking-wide flex items-center gap-1.5 uppercase">
                      <ShieldAlert size={16} /> Fila de Moderação de Rascunhos (WordPress Multi-Role)
                    </h4>
                    <p className="text-xs text-stone-605">
                      Estes rascunhos foram submetidos por <strong>Redatores Diocesanos</strong> locais e aguardam aprovação de um Editor Nacional ou Administrador antes de tornarem-se visíveis ao público em geral.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                      {news.filter(n => !n.approved).length > 0 ? (
                        news.filter(n => !n.approved).map((draft) => (
                          <div key={draft.id} className="bg-white border border-stone-250 p-4 rounded-lg flex flex-col justify-between shadow-sm">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[9px] bg-red-800 text-stone-100 font-bold px-2 py-0.5 rounded uppercase tracking-widest">{draft.category}</span>
                                <span className="text-[10px] text-stone-400">Rascunho</span>
                              </div>
                              <h5 className="font-bold text-stone-900 text-sm">{draft.title}</h5>
                              <p className="text-xs text-stone-500 line-clamp-2">{draft.content}</p>
                              <p className="text-[10px] text-stone-400">Autor: <strong>{draft.author}</strong></p>
                            </div>
                            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-stone-100">
                              <button
                                onClick={() => handleApproveNews(draft.id)}
                                className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-900 text-white text-[11px] font-bold rounded-md flex items-center gap-1 cursor-pointer"
                              >
                                <Check size={12} /> Aprovar Publicação
                              </button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="col-span-full py-4 text-center text-xs text-stone-500 italic">
                          Parabéns! Nenhum rascunho pendente na fila de moderação.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* FORM: WRITE AND CONTRIBUTE ARTICLE (Simulated Multi-Role Editor) */}
            <div className="bg-stone-50 border border-stone-200 rounded-xl p-6" id="news_submission_module">
              <div className="flex items-center gap-2 mb-4">
                <PlusCircle className="text-red-800" size={20} />
                <h3 className="font-serif font-bold text-stone-900 text-lg">
                  Escrever Novo Artigo / Comunicado
                </h3>
              </div>
              
              <div className="bg-white p-3 rounded-lg border border-stone-200/50 mb-4 inline-block text-xs">
                <span>Modo de contribuição ativo: </span>
                <span className="font-bold px-1.5 py-0.5 bg-stone-100 border border-stone-300 rounded text-stone-700">
                  {currentRole}
                </span>
                <span className="text-stone-500 ml-2">({getRoleLabelPt(currentRole)})</span>
              </div>

              {newsSuccessMsg && (
                <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-3 rounded-lg text-sm mb-4">
                  {newsSuccessMsg}
                </div>
              )}

              {newsErrorMsg && (
                <div className="bg-red-50 border border-red-300 text-red-800 p-3 rounded-lg text-sm mb-4 font-medium flex items-start gap-2">
                  <span className="shrink-0 mt-0.5">⚠️</span>
                  <span>{newsErrorMsg}</span>
                </div>
              )}

              <form onSubmit={handleCreateNews} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-600 block">Título do Artigo *</label>
                    <input 
                      type="text" 
                      placeholder="Ex: Novo Padre Toma Posse no Próximo Domingo" 
                      value={newNewsTitle}
                      onChange={e => setNewNewsTitle(e.target.value)}
                      required
                      className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-red-800 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-600 block">Subtítulo / Chamada Rápida</label>
                    <input 
                      type="text" 
                      placeholder="Ex: Bispo preside coroação litúrgica solene diante de centenas de fiéis" 
                      value={newNewsSubtitle}
                      onChange={e => setNewNewsSubtitle(e.target.value)}
                      className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-red-800 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-600 block">Categoria Litúrgica *</label>
                    <select
                      value={newNewsCategory}
                      onChange={e => setNewNewsCategory(e.target.value as any)}
                      className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md outline-none focus:border-red-800"
                    >
                      <option value="noticias">Notícias e Atualidades Gerais</option>
                      <option value="liturgia">Litúrgico / Devocional</option>
                      <option value="doutrina">Doutrina da Fé / Ensino</option>
                      <option value="eventos">Eventos e Romarias</option>
                      <option value="diocesano">Informativos Diocesanos</option>
                      <option value="paroquial font-bold">Informativos Paroquiais</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-600 block">Tags correspondentes (separadas por vírgula)</label>
                    <input 
                      type="text" 
                      placeholder="Ex: Jovens, Sínodo, Caridade" 
                      value={newNewsTags}
                      onChange={e => setNewNewsTags(e.target.value)}
                      className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-red-800 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-stone-600 block">Vincular a uma ID de Templo (Opcional)</label>
                    <input 
                      type="text" 
                      placeholder="Ex: p1 (Paróquia Consolação)" 
                      value={newNewsParishId}
                      onChange={e => setNewNewsParishId(e.target.value)}
                      className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-red-800 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-stone-600 block">Conteúdo Editorial Completo *</label>
                  <textarea 
                    rows={4}
                    placeholder="Escreva as notícias no estilo jornalístico, citando dados relevantes..."
                    value={newNewsContent}
                    required
                    onChange={e => setNewNewsContent(e.target.value)}
                    className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-red-800 outline-none font-sans"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    style={{ color: '#ffffff' }}
                    className="px-6 py-2.5 bg-red-800 hover:bg-slate-900 text-white rounded-xl font-bold text-xs transition-all cursor-pointer shadow-sm"
                  >
                    {currentRole === 'admin' || currentRole === 'editor_nacional' 
                      ? 'Publicar Notícia Noturna Nacional Impreterivelmente' 
                      : 'Enviar Notícia para Revisão da Editoria Nacional'}
                  </button>
                </div>
              </form>
            </div>

          </div>
        )}

        {/* TAB 2: DIRECTORY & GEOLOCATION (PARISHES & COMMUNITIES) */}
        {currentTab === 'directory' && (
          <div className="space-y-6" id="directory_tab_container">
            
            {/* Header info & Simulated GPS controls */}
            <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between justify-start gap-4">
              <div className="space-y-1">
                <h2 className="text-2xl font-serif font-bold text-stone-900">Diretório Nacional da Igreja Católica</h2>
                <p className="text-xs text-stone-500">Mapeamento estruturado de Dioceses, Paróquias, Comunidades Católicas, Congregações e Seminários do Brasil.</p>
              </div>

              {/* simulated GPS locator widget */}
              <div className="bg-stone-50 border border-stone-250 rounded-xl p-3 max-w-sm shrink-0 shadow-inner">
                <div className="flex items-center gap-1.5 text-xs text-stone-700 font-semibold mb-2">
                  <MapPin size={14} className="text-red-800" />
                  <span>Simulador de Proximidade (Geolocalização)</span>
                </div>
                <div className="flex items-center gap-1 flex-wrap">
                  <button 
                    onClick={() => handleSimulateGPS('SaoPaulo')}
                    className={`px-2 py-1 text-[10px] font-bold rounded cursor-pointer ${simulatedLat === -23.5489 ? 'bg-red-800 text-stone-50' : 'bg-white border border-stone-300 hover:bg-stone-50'}`}
                  >
                    Estou em SP
                  </button>
                  <button 
                    onClick={() => handleSimulateGPS('Rio')}
                    className={`px-2 py-1 text-[10px] font-bold rounded cursor-pointer ${simulatedLat === -22.9068 ? 'bg-red-800 text-stone-50' : 'bg-white border border-stone-300 hover:bg-stone-50'}`}
                  >
                    Estou no Rio
                  </button>
                  <button 
                    onClick={() => handleSimulateGPS('Clear')}
                    className="px-2 py-1 text-[10px] bg-stone-200 text-stone-700 hover:bg-stone-300 rounded font-bold cursor-pointer"
                  >
                    Limpar GPS
                  </button>
                </div>
                <div className="text-[10px] text-stone-500 mt-1.5 italic font-medium leading-tight">
                  Status: <span className="text-rose-900 font-bold">{cityNamePlaceholder}</span>{simulatedLat && ` (Latitude: ${simulatedLat} | Longitude: ${simulatedLng})`}
                </div>
              </div>
            </div>

            {/* Filters Row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-stone-100 p-4 rounded-xl border border-stone-200">
              
              {/* Type Filter */}
              <div className="md:col-span-3 space-y-1">
                <label className="text-[10px] font-bold text-stone-600 uppercase">Filtrar por Tipo</label>
                <select
                  value={parishTypeFilter}
                  onChange={(e) => setParishTypeFilter(e.target.value)}
                  className="w-full text-xs p-2 bg-white border border-stone-300 rounded-md cursor-pointer outline-none"
                >
                  <option value="">Todos os Tipos de Templos</option>
                  <option value="diocese">Dioceses / Arquidioceses</option>
                  <option value="paroquia">Paróquias e Matrizes</option>
                  <option value="comunidade">Comunidades de Base e Capelas</option>
                  <option value="seminario">Seminários de Formação</option>
                  <option value="congregacao">Congregações e Associações de Fé</option>
                </select>
              </div>

              {/* Text Search Query */}
              <div className="md:col-span-6 space-y-1">
                <label className="text-[10px] font-bold text-stone-600 uppercase">Buscar Templo ou Localidade</label>
                <div className="relative">
                  <input
                    type="text"
                    value={parishQuery}
                    onChange={(e) => setParishQuery(e.target.value)}
                    placeholder="Busque por 'Consolação', 'São Paulo', 'Sé'..."
                    className="w-full text-xs p-2 pl-8 bg-white border border-stone-300 rounded-md outline-none"
                  />
                  <Search size={14} className="absolute left-2.5 top-3 text-stone-400" />
                </div>
              </div>

              {/* Fast statistic display about directory */}
              <div className="md:col-span-3 flex items-center justify-end">
                <div className="text-stone-500 text-xs font-semibold text-right pr-2">
                  <span className="text-red-800 text-sm font-bold block">{parishes.length}</span>
                  Cadastrados
                </div>
              </div>

            </div>

            {/* Active directory lists */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

              {/* Left pane: The Lists */}
              <div className={`col-span-12 ${selectedParish ? 'lg:col-span-7' : ''} space-y-4`}>
                
                {parishes.length === 0 ? (
                  <div className="p-12 text-center bg-white border border-stone-200 rounded-2xl italic text-stone-500">
                    Nenhum templo correspondente encontrado no diretório nacional. Experimente aliviar os filtros.
                  </div>
                ) : (
                  parishes.map((parish) => (
                    <div 
                      key={parish.id} 
                      onClick={() => setSelectedParish(parish)}
                      className={`cursor-pointer bg-white transition-all rounded-xl shadow-sm border p-4 hover:shadow-md hover:border-red-800 flex flex-col justify-between ${
                        selectedParish?.id === parish.id ? 'ring-2 ring-red-850 border-transparent' : 'border-stone-200'
                      } ${
                        parish.subscriptionTier === 'premium' ? 'bg-stone-50/50 border-amber-300' : ''
                      }`}
                    >
                      {/* Premium Cover Showcase Banner */}
                      {parish.subscriptionTier === 'premium' && parish.premiumBannerUrl && (
                        <div className="h-28 w-full rounded-lg mb-3 bg-cover bg-center overflow-hidden relative" style={{ backgroundImage: `url('${parish.premiumBannerUrl}')` }}>
                          <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 to-transparent"></div>
                          <span className="absolute top-2 right-2 bg-yellow-500 text-stone-950 text-[9px] font-sans font-bold px-2 py-0.5 rounded shadow-sm uppercase tracking-wider flex items-center gap-1 border border-yellow-400">
                            ★ Filiada Premium
                          </span>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row gap-4 items-start justify-between">
                        <div className="flex flex-col sm:flex-row gap-4 items-start">
                          {/* Rich thumbnail image for visual recognition */}
                          <div className="w-full sm:w-28 h-20 rounded-lg overflow-hidden shrink-0 bg-stone-100 flex items-center justify-center border border-stone-200 shadow-sm">
                            <img 
                              src={parish.premiumBannerUrl || (
                                parish.type === 'diocese' 
                                  ? "https://images.unsplash.com/photo-1544085311-11a028465b03?auto=format&fit=crop&q=80&w=300"
                                  : parish.type === 'comunidade'
                                    ? "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&q=80&w=300"
                                    : "https://images.unsplash.com/photo-1515516969-d4008cc6241a?auto=format&fit=crop&q=80&w=300"
                              )} 
                              alt={parish.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                            />
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-bold uppercase tracking-wider bg-stone-200 text-stone-700 px-2 py-0.5 rounded">
                                {parish.type}
                              </span>
                              {parish.subscriptionTier === 'premium' && parish.subscriptionActive && (
                                <span className="text-[9px] font-bold uppercase tracking-wider bg-yellow-105 text-yellow-800 border border-yellow-250 px-1.5 py-0.2 rounded animate-pulse">
                                  Premium Ativa
                                </span>
                              )}
                              {parish.distanceKm !== undefined && (
                                <span className="text-[10px] font-bold bg-blue-100 border border-blue-200 text-blue-800 px-2 py-0.5 rounded-full flex items-center gap-1 animate-fadeIn">
                                  📍 a {parish.distanceKm} Km
                                </span>
                              )}
                            </div>

                            <h3 className="font-serif font-bold text-stone-900 text-base leading-tight group-hover:text-red-850">
                              {parish.name}
                            </h3>
                            
                            <p className="text-xs text-stone-500 font-medium">Cidade: {parish.city} - {parish.state} | {parish.address}</p>
                            <p className="text-[11px] text-stone-400 font-sans mt-0.5">Contato: {parish.phone || 'Sem telefone'} / {parish.email || 'Sem e-mail'}</p>
                          </div>
                        </div>
                        
                        <div className="text-right shrink-0 self-end sm:self-start">
                          <span className="text-xs font-bold text-red-800 group-hover:underline">Ver Ficha &rarr;</span>
                        </div>
                      </div>

                    </div>
                  ))
                )}

              </div>

              {/* Right pane: Parish interactive details */}
              {selectedParish && (
                <div className="col-span-12 lg:col-span-5 bg-white border border-stone-250 rounded-2xl p-6 shadow-md space-y-6 sticky top-24 self-start" id="premium_church_detail">
                  
                  {/* Close button */}
                  <div className="flex justify-between items-center pb-3 border-b border-stone-150">
                    <div>
                      <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">Ficha do Diretório</span>
                      <h3 className="font-serif font-bold text-xl text-stone-950 leading-tight">{selectedParish.name}</h3>
                    </div>
                    <button 
                      onClick={() => setSelectedParish(null)}
                      className="p-1 px-2.5 bg-stone-100 hover:bg-stone-200 rounded text-stone-605 text-xs font-bold cursor-pointer"
                    >
                      fechar
                    </button>
                  </div>

                  {/* Decorative parish landscape header inside detail panel */}
                  <div className="h-36 w-full rounded-xl overflow-hidden relative shadow-sm border border-stone-150 shrink-0">
                    <img 
                      src={selectedParish.premiumBannerUrl || (
                        selectedParish.type === 'diocese' 
                          ? "https://images.unsplash.com/photo-1544085311-11a028465b03?auto=format&fit=crop&q=80&w=600"
                          : selectedParish.type === 'comunidade'
                            ? "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&q=80&w=600"
                            : "https://images.unsplash.com/photo-1515516969-d4008cc6241a?auto=format&fit=crop&q=80&w=600"
                      )} 
                      alt={selectedParish.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
                  </div>

                  {/* Informações Estruturadas do Diretório */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-stone-50 p-2.5 rounded-lg border border-stone-205">
                      <span className="text-[9px] uppercase font-bold text-stone-400 block">Tipo de Templo</span>
                      <span className="font-bold text-stone-800 capitalize">{selectedParish.type}</span>
                    </div>

                    {selectedParish.patronSaint && (
                      <div className="bg-stone-50 p-2.5 rounded-lg border border-stone-205">
                        <span className="text-[9px] uppercase font-bold text-stone-400 block">Santo Padroeiro</span>
                        <span className="font-bold text-stone-800">{selectedParish.patronSaint}</span>
                      </div>
                    )}

                    {selectedParish.bishop && (
                      <div className="bg-stone-50 p-2.5 rounded-lg border border-stone-205 col-span-2">
                        <span className="text-[9px] uppercase font-bold text-stone-400 block">Bispo Diocesano</span>
                        <span className="font-bold text-stone-800">{selectedParish.bishop}</span>
                      </div>
                    )}

                    <div className="bg-stone-50 p-2.5 rounded-lg border border-stone-205 col-span-2 space-y-1">
                      <span className="text-[9px] uppercase font-bold text-stone-400 block">Contatos de Secretaria</span>
                      <div className="flex flex-wrap gap-2 pt-0.5">
                        {selectedParish.whatsapp && (
                          <a 
                            href={`https://wa.me/${selectedParish.whatsapp.replace(/\D/g, '')}`} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.8 rounded font-semibold text-[10px] inline-flex items-center gap-1 hover:bg-emerald-100 transition-all cursor-pointer"
                          >
                            <span>WhatsApp: </span>
                            <strong>{selectedParish.whatsapp}</strong>
                          </a>
                        )}

                        {selectedParish.siteUrl && (
                          <a 
                            href={selectedParish.siteUrl.startsWith('http') ? selectedParish.siteUrl : `https://${selectedParish.siteUrl}`} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="bg-red-50 text-red-800 border border-red-200 px-2 py-0.8 rounded font-semibold text-[10px] inline-flex items-center gap-1 hover:bg-red-100 transition-all cursor-pointer"
                          >
                            <span>Site Oficial ↗</span>
                          </a>
                        )}
                      </div>

                      {selectedParish.socialNetworks && (
                        <div className="flex gap-2 pt-1 border-t border-stone-200/50 mt-1">
                          {selectedParish.socialNetworks.facebook && (
                            <a 
                              href={selectedParish.socialNetworks.facebook} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="text-stone-500 hover:text-slate-900 font-bold text-[10px]"
                            >
                              Facebook 
                            </a>
                          )}
                          {selectedParish.socialNetworks.instagram && (
                            <a 
                              href={selectedParish.socialNetworks.instagram} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="text-stone-500 hover:text-slate-900 font-bold text-[10px]"
                            >
                              Instagram
                            </a>
                          )}
                          {selectedParish.socialNetworks.youtube && (
                            <a 
                              href={selectedParish.socialNetworks.youtube} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="text-stone-500 hover:text-slate-900 font-bold text-[10px]"
                            >
                              YouTube
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Parish premium features block */}
                  {selectedParish.subscriptionTier === 'premium' ? (
                    <div className="bg-amber-500/5 border border-amber-300/40 rounded-xl p-4 space-y-2">
                      <h4 className="text-amber-800 text-xs font-sans font-bold uppercase tracking-wider flex items-center gap-1">
                        ★ Benefícios Premium Habilitados
                      </h4>
                      <p className="text-xs text-stone-605 leading-relaxed">
                        Esta paróquia possui assinatura ativa no Asaas, o que lhe dá direito a exibir galeria de avisos, cobertura fotográfica e anúncios patrocinados no topo do diretório.
                      </p>
                      {selectedParish.about && (
                        <div className="pt-2 border-t border-amber-200/50">
                          <span className="text-[10px] font-bold text-stone-500 block uppercase">Histórico / Sobre:</span>
                          <p className="text-xs text-stone-700 italic font-serif leading-relaxed">{selectedParish.about}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-stone-550 uppercase">Versão Gratuita (Free Tier)</span>
                        
                        <button 
                          onClick={() => {
                            setAsaasParishId(selectedParish.id);
                            setCurrentTab('asaas');
                          }}
                          className="text-[10px] bg-yellow-500 text-stone-950 font-bold px-2 py-0.8 rounded hover:bg-yellow-600 transition-all cursor-pointer"
                        >
                          PROMOVER PARA PREMIUM
                        </button>
                      </div>
                      <p className="text-xs text-stone-500 leading-snug">
                        As informações básicas são mantidas pelo Administrador da Rede. Paróquias Premium podem gerenciar e aprovar conteúdos exclusivos.
                      </p>
                    </div>
                  )}

                  {/* Mass Times (Horário das Celebrações) */}
                  <div className="space-y-3">
                    <h4 className="text-xs uppercase tracking-wider font-bold text-stone-600 border-b border-stone-100 pb-1 flex items-center gap-1">
                      <Clock size={14} className="text-red-800" /> Horário das Celebrações (Santa Missa)
                    </h4>
                    {selectedParish.massTimes && selectedParish.massTimes.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {selectedParish.massTimes.map((time, idx) => (
                          <div key={idx} className="bg-stone-50 border border-stone-200 p-2.5 rounded-lg text-xs font-semibold flex justify-between items-center leading-none">
                            <span className="text-stone-850">{time}</span>
                            
                            {/* Mass edit control ONLY for authorized editor of this specific parish */}
                            {(currentRole === 'admin' || 
                              (currentRole === 'editor_paroquial' && selectedParish.id === 'p1') ||
                              (currentRole === 'editor_diocesano' && selectedParish.dioceseId === 'd1')) && (
                              <button 
                                onClick={() => handleDeleteMassTime(idx)}
                                className="text-red-600 hover:text-red-950 font-bold text-xs p-1 ml-1 cursor-pointer"
                                title="Excluir Horário"
                              >
                                &times;
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-stone-400 italic">Nenhum horário de missa cadastrado.</p>
                    )}

                    {/* Editor Add Mass Form */}
                    {(currentRole === 'admin' || 
                      (currentRole === 'editor_paroquial' && selectedParish.id === 'p1') ||
                      (currentRole === 'editor_diocesano' && selectedParish.dioceseId === 'd1')) && (
                      <form onSubmit={handleAddMassTime} className="mt-2 flex gap-2">
                        <input 
                          type="text" 
                          placeholder="Ex: Dom: 19:30" 
                          value={editMassTimeText}
                          onChange={e => setEditMassTimeText(e.target.value)}
                          className="text-xs p-2 border border-stone-300 rounded-md bg-white flex-1 outline-none"
                        />
                        <button 
                          type="submit" 
                          className="px-3 bg-slate-900 border border-slate-900 text-stone-100 text-xs font-bold rounded-md cursor pointer"
                        >
                          Adicionar
                        </button>
                      </form>
                    )}
                  </div>

                  {/* Confession Times */}
                  {selectedParish.confessionTimes && selectedParish.confessionTimes.length > 0 && (
                    <div className="space-y-3">
                      <h4 className="text-xs uppercase tracking-wider font-bold text-stone-600 border-b border-stone-100 pb-1 flex items-center gap-1">
                        🔒 Atendimentos de Confissão Sacramental
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedParish.confessionTimes.map((time, idx) => (
                          <span key={idx} className="bg-red-50 text-red-800 border border-red-200 text-xs font-medium px-2.5 py-1 rounded-md leading-none">
                            {time}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Calendar of Events / Festivals */}
                  <div className="space-y-3">
                    <h4 className="text-xs uppercase tracking-wider font-bold text-stone-600 border-b border-stone-100 pb-1 flex items-center gap-1">
                      <Calendar size={14} className="text-red-800" /> Agenda e Festividades do Canal
                    </h4>
                    {selectedParish.events && selectedParish.events.length > 0 ? (
                      <div className="space-y-2">
                        {selectedParish.events.map((evt) => (
                          <div key={evt.id} className="bg-stone-50 border border-stone-150 p-3 rounded-xl">
                            <div className="flex justify-between text-xs font-bold">
                              <span className="text-slate-805 leading-snug">{evt.title}</span>
                              <span className="text-red-800 uppercase tracking-widest text-[9.5px] italic">{evt.date} às {evt.time}</span>
                            </div>
                            {evt.description && <p className="text-[11px] text-stone-500 mt-1">{evt.description}</p>}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-stone-400 italic">Sem eventos agendados para este templo.</p>
                    )}

                    {/* Editor Add Event Form */}
                    {(currentRole === 'admin' || 
                      (currentRole === 'editor_paroquial' && selectedParish.id === 'p1') ||
                      (currentRole === 'editor_diocesano' && selectedParish.dioceseId === 'd1')) && (
                      <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200 mt-3 space-y-2">
                        <span className="text-[10px] font-bold text-stone-600 uppercase block">Anunciar Nova Festividade / Encontro</span>
                        
                        {eventErrorMsg && (
                          <div className="text-[11px] font-medium text-red-700 bg-red-50 border border-red-200 p-2 rounded leading-snug">
                            ⚠️ {eventErrorMsg}
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-2">
                          <input 
                            type="text" 
                            placeholder="Título*" 
                            value={editEventTitle}
                            onChange={e => setEditEventTitle(e.target.value)}
                            className="text-xs p-2 bg-white border border-stone-300 rounded"
                          />
                          <input 
                            type="date" 
                            value={editEventDate}
                            onChange={e => setEditEventDate(e.target.value)}
                            className="text-xs p-2 bg-white border border-stone-300 rounded"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input 
                            type="text" 
                            placeholder="Horário (ex: 18:30)" 
                            value={editEventTime}
                            onChange={e => setEditEventTime(e.target.value)}
                            className="text-xs p-2 bg-white border border-stone-300 rounded"
                          />
                          <input 
                            type="text" 
                            placeholder="Breve Descrição" 
                            value={editEventDesc}
                            onChange={e => setEditEventDesc(e.target.value)}
                            className="text-xs p-2 bg-white border border-stone-300 rounded"
                          />
                        </div>
                        <button 
                          onClick={handleAddLocalEvent}
                          className="w-full text-center bg-red-800 hover:bg-slate-900 text-white font-bold py-1.5 rounded-lg text-xs cursor-pointer"
                        >
                          Publicar Evento Paroquial
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Diocesan Authority Info */}
                  <div className="bg-stone-100 p-4 rounded-xl border border-stone-200 flex items-center gap-3">
                    <div className="w-10 h-10 bg-red-800 text-stone-100 text-sm font-serif font-bold rounded-lg flex items-center justify-center">
                      Ω
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-stone-500 uppercase">Hierarquia Diocesana</p>
                      <p className="text-xs font-bold text-stone-800">
                        {selectedParish.dioceseName || selectedParish.name}
                      </p>
                      {selectedParish.pastor && (
                        <p className="text-[10px] text-stone-500">Pároco Responsante: <strong>{selectedParish.pastor}</strong></p>
                      )}
                    </div>
                  </div>

                </div>
              )}

            </div>

            {/* FORM: REGISTER NEW TEMPLE (WP CMS STYLE) */}
            {(currentRole === 'admin' || currentRole === 'editor_nacional') && (
              <div className="bg-stone-50 border border-stone-200 rounded-xl p-6" id="parish_creation_module">
                <div className="flex items-center gap-2 mb-4">
                  <PlusCircle className="text-indigo-900" size={20} />
                  <h3 className="font-serif font-bold text-stone-900 text-lg">
                    Cadastrar Novo Templo, Diocese ou Congregação (Painel Administrativo)
                  </h3>
                </div>

                {newParishSuccessMessage && (
                  <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-3 rounded-lg text-sm mb-4">
                    {newParishSuccessMessage}
                  </div>
                )}

                <form onSubmit={handleCreateParish} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    
                    <div className="md:col-span-4 space-y-1">
                      <label className="text-xs font-bold text-stone-600 block">Nome do Templo / Regional *</label>
                      <input 
                        type="text" 
                        placeholder="Ex: Paróquia São João Batista" 
                        value={newParishName}
                        onChange={e => setNewParishName(e.target.value)}
                        required
                        className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-indigo-900 outline-none"
                      />
                    </div>

                    <div className="md:col-span-4 space-y-1">
                      <label className="text-xs font-bold text-stone-600 block">Tipo Categoria *</label>
                      <select
                        value={newParishType}
                        onChange={e => setNewParishType(e.target.value as any)}
                        className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md outline-none focus:border-indigo-900"
                      >
                        <option value="diocese">Diocese / Arquidiocese</option>
                        <option value="paroquia">Paróquia e Matriz</option>
                        <option value="comunidade">Capela / Comunidade de Base</option>
                        <option value="seminario">Seminário de Formação</option>
                        <option value="congregacao">Congregação de Irmãos</option>
                      </select>
                    </div>

                    <div className="md:col-span-2 space-y-1">
                      <label className="text-xs font-bold text-stone-600 block">Cidade *</label>
                      <input 
                        type="text" 
                        placeholder="Ex: Campinas" 
                        value={newParishCity}
                        onChange={e => setNewParishCity(e.target.value)}
                        required
                        className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-indigo-900 outline-none"
                      />
                    </div>

                    <div className="md:col-span-2 space-y-1">
                      <label className="text-xs font-bold text-stone-600 block">Estado *</label>
                      <input 
                        type="text" 
                        placeholder="Ex: SP" 
                        maxLength={2}
                        value={newParishState}
                        onChange={e => setNewParishState(e.target.value.toUpperCase())}
                        required
                        className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-indigo-900 outline-none"
                      />
                    </div>

                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-stone-600 block">Endereço Logradouro</label>
                      <input 
                        type="text" 
                        placeholder="Ex: Rua das Flores, 123 - Centro" 
                        value={newParishAddress}
                        onChange={e => setNewParishAddress(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-indigo-900 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-stone-600 block">Telefone de Contato</label>
                      <input 
                        type="text" 
                        placeholder="Ex: (11) 2244-5566" 
                        value={newParishPhone}
                        onChange={e => setNewParishPhone(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-indigo-900 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-stone-600 block">E-mail da Secretaria</label>
                      <input 
                        type="email" 
                        placeholder="Ex: contato@saojoao.com.br" 
                        value={newParishEmail}
                        onChange={e => setNewParishEmail(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-indigo-900 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-4 space-y-1">
                      <label className="text-xs font-bold text-stone-600 block">Pároco / Reitor Responsável</label>
                      <input 
                        type="text" 
                        placeholder="Ex: Padre Marcos Aurelio" 
                        value={newParishPastor}
                        onChange={e => setNewParishPastor(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-indigo-900 outline-none"
                      />
                    </div>
                    {newParishType === 'diocese' ? (
                      <div className="md:col-span-4 space-y-1">
                        <label className="text-xs font-bold text-stone-600 block">Bispo Responsável</label>
                        <input 
                          type="text" 
                          placeholder="Ex: Cardeal Dom Odilo Scherer" 
                          value={newParishBishop}
                          onChange={e => setNewParishBishop(e.target.value)}
                          className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-indigo-900 outline-none"
                        />
                      </div>
                    ) : (
                      <div className="md:col-span-4 space-y-1">
                        <label className="text-xs font-bold text-stone-600 block">Padroeiro do Templo</label>
                        <input 
                          type="text" 
                          placeholder="Ex: São Judas Tadeu" 
                          value={newParishPatronSaint}
                          onChange={e => setNewParishPatronSaint(e.target.value)}
                          className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-indigo-900 outline-none"
                        />
                      </div>
                    )}
                    <div className="md:col-span-4 space-y-1">
                      <label className="text-xs font-bold text-stone-600 block">WhatsApp da Secretaria</label>
                      <input 
                        type="text" 
                        placeholder="Ex: (11) 98765-4321" 
                        value={newParishWhatsapp}
                        onChange={e => setNewParishWhatsapp(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-indigo-900 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-4 space-y-1">
                      <label className="text-xs font-bold text-stone-600 block">Site Oficial da Paróquia</label>
                      <input 
                        type="text" 
                        placeholder="Ex: https://consolacao.org.br" 
                        value={newParishSiteUrl}
                        onChange={e => setNewParishSiteUrl(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-indigo-900 outline-none"
                      />
                    </div>
                    <div className="md:col-span-8 space-y-1">
                      <label className="text-xs font-bold text-stone-600 block">Horários de Confessário (Separados por vírgula)</label>
                      <input 
                        type="text" 
                        placeholder="Ex: Terça: 09:00 - 12:00, Quinta: 14:00 - 17:00" 
                        value={newParishConfessionTimes}
                        onChange={e => setNewParishConfessionTimes(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-indigo-900 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-12 space-y-1">
                      <label className="text-xs font-bold text-stone-600 block">Sobre / Histórico do local (Exibido se Premium)</label>
                      <input 
                        type="text" 
                        placeholder="Ex: Fundada por imigrantes italianos no século XIX, preserva patrimônios artísticos sacros." 
                        value={newParishAbout}
                        onChange={e => setNewParishAbout(e.target.value)}
                        className="w-full text-xs p-2.5 bg-white border border-stone-300 rounded-md focus:border-indigo-900 outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-slate-900 hover:bg-slate-950 text-white rounded-xl font-bold text-xs transition-all cursor-pointer"
                    >
                      Registrar Templo no Diretório
                    </button>
                  </div>
                </form>
              </div>
            )}

          </div>
        )}

        {/* TAB 3: DYNAMIC ACCORDING DATED LITURGY */}
        {currentTab === 'liturgia' && (
          <div className="space-y-6" id="liturgia_tab_container">
            
            {/* Header info */}
            <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div className="space-y-1">
                <h2 className="text-2xl font-serif font-bold text-stone-900 flex items-center gap-2">
                  <Sparkles size={22} className="text-amber-500" />
                  Liturgia Diária Automatizada (Gemini IA)
                </h2>
                <p className="text-xs text-stone-500">
                  Estudo teológico de liturgias, Evangelhos e Memória dos Santos gerados por inteligência artificial ou fallback devocional local.
                </p>
              </div>

              {/* Date selection controller */}
              <div className="flex items-center gap-3 bg-stone-50 border border-stone-250 p-3 rounded-xl shrink-0">
                <span className="text-xs font-bold text-stone-600">Consultar outra Data:</span>
                <input 
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="text-xs bg-white border border-stone-300 rounded px-2.5 py-1 focus:ring-1 focus:ring-amber-500 outline-none cursor-pointer font-bold text-stone-850"
                />
              </div>
            </div>

            {/* Main daily template block styled with premium classical typography */}
            {loadingLiturgia ? (
              <div className="min-h-[400px] flex flex-col items-center justify-center bg-white border border-stone-250 rounded-2xl p-12 text-stone-500 space-y-3">
                <Loader2 className="animate-spin text-amber-500" size={40} />
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Solicitando análise teológica ao conselho canônico do Gemini...</p>
              </div>
            ) : liturgiaData ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Liturgical Reading segment */}
                <div className="lg:col-span-8 bg-white border border-stone-200 rounded-2xl p-8 shadow-sm space-y-6">
                  
                  {/* Gospel header */}
                  <div className="space-y-2 border-b border-stone-150 pb-4">
                    <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest block bg-amber-50 border border-amber-200 w-fit px-2.5 py-0.8 rounded">
                      Leitura do Evangelho do Dia
                    </span>
                    <h3 className="font-serif font-black text-3xl text-stone-950 leading-tight">
                      Evangelho segundo {liturgiaData.liturgiaEvangelhoRef}
                    </h3>
                    <p className="text-xs text-stone-400 font-sans italic">Data litúrgica da consulta: {selectedDate}</p>
                  </div>

                  {/* Sacred Text display */}
                  <div className="p-6 bg-stone-50 border-l-4 border-red-800 rounded-r-xl">
                    <p className="font-serif italic text-stone-900 leading-relaxed text-sm whitespace-pre-line md:text-base">
                      &ldquo;{liturgiaData.liturgiaEvangelhoTexto}&rdquo;
                    </p>
                    <span className="text-[10px] uppercase font-bold text-red-850 tracking-wider block mt-4 font-sans">— Palavra da Salvação. Glória a vós, Senhor.</span>
                  </div>

                  {/* Homiletical Reflection reflection */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold font-sans uppercase tracking-widest text-slate-400">
                      Reflexão Ecumênica Teológica
                    </h4>
                    <p className="text-stone-700 leading-relaxed text-xs md:text-sm font-sans">
                      {liturgiaData.liturgiaReflexao}
                    </p>
                  </div>

                </div>

                {/* Hagiography / Biography of Saint of the Day */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* The Saint card */}
                  <div className="bg-stone-900 text-stone-105 rounded-2xl p-6 border border-stone-800 shadow-md space-y-4">
                    <div className="space-y-1">
                      <span className="text-[9px] uppercase font-bold tracking-widest text-amber-500 block">Homenagem do Calendário Católico</span>
                      <h4 className="font-serif font-black text-2xl text-stone-50">{liturgiaData.santoNome}</h4>
                      <p className="text-[10px] text-stone-400 italic">Santo do Dia</p>
                    </div>

                    <p className="text-xs leading-relaxed text-stone-300 font-sans">
                      {liturgiaData.santoBiografia}
                    </p>

                    <div className="pt-3 border-t border-stone-800 flex items-center justify-between text-[10px] text-stone-500">
                      <span>Memória Obrigatória</span>
                      <span>Cor: Branco/Vermelho</span>
                    </div>
                  </div>

                  {/* API Source note info */}
                  <div className="bg-white border border-stone-200 rounded-xl p-4 text-xs space-y-1 text-stone-550 shadow-inner">
                    <span className="font-bold text-stone-700 block uppercase text-[10px] tracking-wider">Origem dos Dados:</span>
                    <p className="leading-snug">{liturgiaData.source}</p>
                    <p className="text-[10px] text-slate-400 pt-1.5 leading-snug border-t border-stone-100">
                      Chave API Gemini do Usuário detectada em runtime no servidor. Conteúdos teológicos gerados de forma canônica e respeitosa.
                    </p>
                  </div>

                </div>

              </div>
            ) : null}

          </div>
        )}

        {/* TAB 4: ASAAS MONETIZATION SANDBOX & ADSERVER */}
        {currentTab === 'asaas' && (
          <div className="space-y-6" id="asaas_tab_container">
            
            {/* Header info */}
            <div className="bg-stone-900 text-slate-100 border border-stone-800 rounded-2xl p-6 shadow-sm">
              <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] uppercase font-bold px-2.5 py-0.5 rounded tracking-wide">Integração Financeira</span>
              <h2 className="text-2xl font-serif font-bold text-stone-100 tracking-tight mt-1">
                Ambiente de Cobranças e AdServer (Simulador Asaas ERP)
              </h2>
              <p className="text-xs text-stone-400 font-sans mt-1">
                Monetize templos locais via assinaturas premium corporativas e configure campanhas direcionadas no painel publicitário.
              </p>
            </div>

            {/* Asaas payment status and client simulation metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left pane: Active Subscriptions & Invoices reports */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Asaas Checkout Form */}
                <div className="bg-white border border-stone-205 rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="font-serif font-bold text-stone-900 text-lg flex items-center gap-1.5 border-b border-stone-100 pb-2">
                    <DollarSign className="text-emerald-700" />
                    Simulador de Checkout de Inscrições (Asaas API Gateway)
                  </h3>

                  <form onSubmit={handleTriggerAsaasCheckout} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-stone-600 block uppercase">Selecionar Paróquia/Matriz *</label>
                      <select
                        value={asaasParishId}
                        onChange={e => setAsaasParishId(e.target.value)}
                        required
                        className="w-full text-xs p-2 bg-stone-50 border border-stone-300 rounded"
                      >
                        <option value="">Selecione...</option>
                        {parishes.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} ({p.city})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-stone-600 block uppercase">Plano Adquirido *</label>
                      <select
                        value={asaasTier}
                        onChange={e => setAsaasTier(e.target.value as any)}
                        className="w-full text-xs p-2 bg-stone-50 border border-stone-300 rounded"
                      >
                        <option value="premium">Premium Paróquias (R$ 150/mês)</option>
                        <option value="free">Destaque Anual Organizacional (R$ 490/ano)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-stone-600 block uppercase">Forma de Cobrança *</label>
                      <select
                        value={asaasMethod}
                        onChange={e => setAsaasMethod(e.target.value as any)}
                        className="w-full text-xs p-2 bg-stone-50 border border-stone-300 rounded"
                      >
                        <option value="PIX">Pix Recorrente Instantâneo</option>
                        <option value="CREDIT_CARD">Cartão de Crédito Digital</option>
                        <option value="BOLETO">Boleto Bancário Registrado</option>
                      </select>
                    </div>

                    <div>
                      <button
                        type="submit"
                        className="w-full text-center bg-emerald-800 text-stone-50 text-xs font-bold py-2.5 rounded-lg hover:bg-emerald-950 transition-all cursor-pointer"
                      >
                        Gerar Fatura Asaas
                      </button>
                    </div>

                  </form>
                </div>

                {/* Simulated Checkout Screen popup area if order issued */}
                {checkoutSubscription && (
                  <div className="bg-yellow-500/5 border-2 border-yellow-500/40 rounded-2xl p-6 space-y-4 animate-scaleUp">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="bg-yellow-600 text-white font-sans text-[9px] font-bold px-2 py-0.5 rounded tracking-wider uppercase">Fatura Pendente (Asaas ERP)</span>
                        <h4 className="font-serif font-bold text-stone-900 text-base mt-1">Aguardando Pagamento para: {checkoutSubscription.parishName}</h4>
                      </div>
                      <button 
                        onClick={() => setCheckoutSubscription(null)}
                        className="p-1 px-2.5 bg-stone-200 text-stone-800 text-xs font-bold rounded cursor-pointer"
                      >
                        cancelar
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white p-4 rounded-xl border border-stone-250">
                      <div className="space-y-2">
                        <p className="text-xs">Valor da Assinatura: <strong>R$ {checkoutSubscription.value.toFixed(2)}</strong></p>
                        <p className="text-xs">Forma: <strong>{checkoutSubscription.paymentMethod}</strong> ({checkoutSubscription.cycle})</p>
                        <p className="text-xs">Status atual de liberação: <span className="text-amber-700 font-bold underline">Restrito / Pendente</span></p>
                        <p className="text-[10px] text-stone-400">ID da Transação: {checkoutSubscription.id}</p>
                      </div>

                      {/* Pix visual simulator code block */}
                      {checkoutSubscription.paymentMethod === 'PIX' ? (
                        <div className="p-3 bg-stone-50 border border-stone-200 rounded-lg flex flex-col items-center justify-center space-y-2">
                          <div className="p-2 bg-white border border-stone-300 rounded flex items-center justify-center font-mono text-[9px] select-all max-w-[250px] overflow-hidden whitespace-nowrap">
                            00020126360014br.gov.bcb.pix0114t...
                          </div>
                          <span className="text-[9px] uppercase tracking-wider text-slate-500">Chave Copia-e-Cola Pix simulated</span>
                          <button
                            onClick={() => handleSimulatePaymentConfirmation(checkoutSubscription.id, checkoutSubscription.payments[0]?.id)}
                            className="bg-emerald-700 hover:bg-emerald-900 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle size={12} /> Simular Confirmação Pix (Webhook Asaas)
                          </button>
                        </div>
                      ) : (
                        <div className="p-3 bg-stone-50 border border-stone-200 rounded-lg flex flex-col items-center justify-center space-y-2 text-center">
                          <p className="text-xs text-stone-600">Simule o clique para aprovar este boleto/cartão e atualizar o banco de dados.</p>
                          <button
                            onClick={() => handleSimulatePaymentConfirmation(checkoutSubscription.id, checkoutSubscription.payments[0]?.id)}
                            className="bg-emerald-700 hover:bg-emerald-900 text-white text-[11px] font-bold px-3 py-1.5 rounded-lg cursor-pointer"
                          >
                            Confirmar Liquidação no Banco
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Subscriptions ledger table list */}
                <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-4">
                  <h3 className="font-serif font-bold text-stone-900 text-lg">Diretório Litúrgico das Assinaturas Registradas</h3>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-stone-50 border-b border-stone-200 font-bold text-stone-605">
                          <th className="p-3">Templo Beneficiado</th>
                          <th className="p-3">ID Plano</th>
                          <th className="p-3">Mensalidade</th>
                          <th className="p-3">Ciclo</th>
                          <th className="p-3">Forma</th>
                          <th className="p-3">Status Liberação</th>
                        </tr>
                      </thead>
                      <tbody>
                        {subscriptions.map((sub) => (
                          <tr key={sub.id} className="border-b border-stone-100 hover:bg-stone-50/50">
                            <td className="p-3 font-bold text-stone-900">{sub.parishName}</td>
                            <td className="p-3 text-stone-400">{sub.id}</td>
                            <td className="p-3 font-bold text-stone-750">R$ {sub.value.toFixed(2)}</td>
                            <td className="p-3 text-stone-500">{sub.cycle}</td>
                            <td className="p-3"><span className="px-1.5 py-0.5 bg-stone-100 rounded text-[10px] font-bold text-stone-700">{sub.paymentMethod}</span></td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                sub.status === 'ACTIVE' 
                                  ? 'bg-emerald-100 text-emerald-805' 
                                  : 'bg-amber-100 text-amber-800'
                              }`}>
                                {sub.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>

              {/* Right pane: Ad Server creation form and stats (Admin only view, simple alert for others) */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* AdServer controller summary stats banner */}
                <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-4">
                  <h4 className="font-serif font-bold text-stone-950 text-base border-b border-stone-100 pb-2">Sistema AdServer de Publicidade</h4>
                  
                  <div className="space-y-3">
                    <div className="bg-stone-50 p-3 rounded-lg border border-stone-205">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-stone-505">Espaço Topo Nacional:</span>
                        <span className="font-bold text-red-800">Ativo</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-stone-400 mt-1">
                        <span>Cliques Totais: 432 Clites</span>
                        <span>Views: 2,310</span>
                      </div>
                    </div>

                    <div className="bg-stone-50 p-3 rounded-lg border border-stone-205">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-stone-550">Espaço Lateral Regional:</span>
                        <span className="font-bold text-purple-800">Filtrado</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-stone-400 mt-1">
                        <span>Cliques Totais: 180 Clites</span>
                        <span>Views: 1,200</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ADSERVER ACTION: CREATE CAMPAIGN (Admin only or warning banner) */}
                {currentRole === 'admin' ? (
                  <div className="bg-white border-2 border-stone-900 rounded-2xl p-5 shadow-md space-y-4">
                    <span className="bg-red-800 text-stone-50 text-[9px] font-sans font-bold px-2 py-0.5 rounded uppercase">Configuração AdServer</span>
                    <h4 className="font-serif font-black text-stone-950 text-base">Injetar Novo Banner Patrocinado</h4>
                    
                    {adSuccessMessage && (
                      <p className="text-xs text-emerald-800 bg-emerald-50 p-2 rounded border border-emerald-305">{adSuccessMessage}</p>
                    )}

                    <form onSubmit={handleLaunchAd} className="space-y-2 mt-2">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-stone-600 block uppercase font-sans">Título do Anúncio *</label>
                        <input 
                          type="text" 
                          placeholder="Ex: Novo Livro de Orações Vozes" 
                          value={newAdTitle}
                          onChange={e => setNewAdTitle(e.target.value)}
                          required
                          className="w-full text-xs p-2 bg-stone-50 border border-stone-300 rounded"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-stone-600 block uppercase font-sans">Anunciante Corporativo *</label>
                        <input 
                          type="text" 
                          placeholder="Ex: Editora Paulinas LTDA" 
                          value={newAdCompanyName}
                          onChange={e => setNewAdCompanyName(e.target.value)}
                          required
                          className="w-full text-xs p-2 bg-stone-50 border border-stone-300 rounded"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-stone-600 block uppercase font-sans">Posicionamento Layout *</label>
                        <select
                          value={newAdPosition}
                          onChange={e => setNewAdPosition(e.target.value as any)}
                          className="w-full text-xs p-2 bg-stone-50 border border-stone-300 rounded"
                        >
                          <option value="national_top">Banner de Topo Nacional (Todos os acessos)</option>
                          <option value="regional_sidebar">Sidebar Diocese Scoped (Aparece apenas na diocese d1)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-stone-600 block uppercase font-sans">URL da Imagem Banner</label>
                        <input 
                          type="text" 
                          placeholder="Ex: https://images.unsplash.com/photo-..." 
                          value={newAdImageUrl}
                          onChange={e => setNewAdImageUrl(e.target.value)}
                          className="w-full text-xs p-2 bg-stone-50 border border-stone-300 rounded"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-stone-600 block uppercase font-sans">Destino Link URL</label>
                        <input 
                          type="text" 
                          value={newAdLinkUrl}
                          onChange={e => setNewAdLinkUrl(e.target.value)}
                          placeholder="Ex: https://siteanunciante.com.br" 
                          className="w-full text-xs p-2 bg-stone-50 border border-stone-300 rounded"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full text-center bg-slate-900 text-stone-105 font-bold py-2 rounded-lg text-xs hover:bg-slate-950 transition-all cursor-pointer mt-3"
                      >
                        Ativar Campanha Instantaneamente
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="bg-stone-100 p-5 rounded-xl border border-stone-250 text-xs text-stone-500 space-y-2">
                    <p className="font-bold flex items-center gap-1"><ShieldAlert size={14} /> Permissão Exclusiva de Administrador</p>
                    <p className="leading-relaxed">Sua permissão ativa atual é <strong>{currentRole}</strong>. Altere para o login simulado de <strong>Administrador Geral</strong> no seletor de acesso no cabeçalho do site para criar novas campanhas publicitárias no AdServer.</p>
                  </div>
                )}

              </div>

            </div>

          </div>
        )}

        {/* TAB 5: CMS DASHBOARD STATE REVIEW */}
        {currentTab === 'dashboard' && (
          <div className="space-y-6" id="dashboard_tab_container">
            
            {/* Title Info */}
            <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm">
              <h2 className="text-2xl font-serif font-bold text-stone-900">Painel Geral de Usuários, Hierarquias e Relatórios de Acesso</h2>
              <p className="text-xs text-stone-500">
                Visualize todos os relatórios agregados de tráfego, as permissões concedidas de acordo com as leis do Sínodo Digital e mude de usuário para experimentar as restrições rígidas.
              </p>
            </div>

            {/* Status indicators */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              
              <div className="bg-white border border-stone-200 p-5 rounded-xl shadow-sm text-center">
                <span className="text-[10px] uppercase font-bold text-stone-400">Total de Views de Notícias</span>
                <span className="text-3xl font-black font-serif text-slate-900 block mt-1">2.882</span>
                <span className="text-[10px] text-emerald-600 font-bold block mt-1">📈 +12% do mês anterior</span>
              </div>

              <div className="bg-white border border-stone-200 p-5 rounded-xl shadow-sm text-center">
                <span className="text-[10px] uppercase font-bold text-stone-400">Paróquias Premium Integradas</span>
                <span className="text-3xl font-black font-serif text-amber-700 block mt-1">4</span>
                <span className="text-[10px] text-stone-405 block mt-1">Sincronizado via Asaas</span>
              </div>

              <div className="bg-white border border-stone-200 p-5 rounded-xl shadow-sm text-center">
                <span className="text-[10px] uppercase font-bold text-stone-400">Impressões do AdServer</span>
                <span className="text-3xl font-black font-serif text-indigo-900 block mt-1">3.960</span>
                <span className="text-[10px] text-indigo-605 block mt-1">Clicks de conversão: 17.6%</span>
              </div>

              <div className="bg-white border border-stone-200 p-5 rounded-xl shadow-sm text-center">
                <span className="text-[10px] uppercase font-bold text-stone-400">Notícias Cadastradas</span>
                <span className="text-3xl font-black font-serif text-stone-850 block mt-1">{news.length}</span>
                <span className="text-[10px] text-stone-400 block mt-1">Incluso pendentes e publicados</span>
              </div>

            </div>

            {/* Detailed technical breakdown of dynamic multi-user scope matrix */}
            <div className="bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-serif font-black text-stone-950 text-lg">Matriz Técnica de Permissões Católicas Nacionais</h3>
              
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-stone-50 font-bold border-b border-stone-200 text-stone-605">
                      <th className="p-3">Nível de Permissão (Role)</th>
                      <th className="p-3">Gerenciamento Notícias Gerais</th>
                      <th className="p-3">Gestão de Horários/Eventos</th>
                      <th className="p-3">Faturamento Asaas (Financeiro)</th>
                      <th className="p-3">AdServer Publicidade</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-stone-100 hover:bg-stone-50">
                      <td className="p-3 font-semibold text-rose-800">Administrador Geral</td>
                      <td className="p-3">Visualiza, edita, publica e aprova rascunhos.</td>
                      <td className="p-3">Modifica dados de todas as dioceses/paróquias.</td>
                      <td className="p-3">Visualiza e emite faturas globais Asaas.</td>
                      <td className="p-3">Controle total de veiculação e relatórios.</td>
                    </tr>
                    <tr className="border-b border-stone-100 hover:bg-stone-50">
                      <td className="p-3 font-semibold text-amber-700">Editor Nacional</td>
                      <td className="p-3">Controle pleno, aprovação de rascunhos de redatores.</td>
                      <td className="p-3">Gerenciamento no diretório nacional.</td>
                      <td className="p-3">Apenas leitura de relatórios.</td>
                      <td className="p-3">Apenas leitura.</td>
                    </tr>
                    <tr className="border-b border-stone-100 hover:bg-stone-50">
                      <td className="p-3 font-semibold text-purple-700">Editor Diocesano</td>
                      <td className="p-3">Escreve notícias de sua Arquidiocese d1.</td>
                      <td className="p-3">Modifica templos de sua circunscrição d1.</td>
                      <td className="p-3">Sem acesso.</td>
                      <td className="p-3">Sem acesso.</td>
                    </tr>
                    <tr className="border-b border-stone-100 hover:bg-stone-50">
                      <td className="p-3 font-semibold text-emerald-700">Editor Paroquial</td>
                      <td className="p-3">Modifica notícias vinculadas apenas à Matriz p1.</td>
                      <td className="p-3">Modifica eventos e missas da Matriz p1.</td>
                      <td className="p-3">Sem acesso.</td>
                      <td className="p-3">Sem acesso.</td>
                    </tr>
                    <tr className="border-b border-stone-100 hover:bg-stone-50">
                      <td className="p-3 font-semibold text-sky-700">Redator Voluntário</td>
                      <td className="p-3">Escreve textos. Salva automaticamente como rascunho.</td>
                      <td className="p-3">Sem acesso.</td>
                      <td className="p-3">Sem acesso.</td>
                      <td className="p-3">Sem acesso.</td>
                    </tr>
                    <tr className="border-b border-stone-100 hover:bg-stone-50">
                      <td className="p-3 text-stone-505">Fiel / Usuário comum</td>
                      <td className="p-3">Apenas leitura de artigos aprovados.</td>
                      <td className="p-3">Consome agenda e calcula proximidade via GPS.</td>
                      <td className="p-3">Sem acesso.</td>
                      <td className="p-3">Sem acesso.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* Styled Professional Footer */}
      <footer className="bg-stone-900 text-stone-400 border-t border-stone-850 px-4 sm:px-6 lg:px-8 py-8 shrink-0 mt-12 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-1 text-center md:text-left">
            <h4 className="font-serif font-black text-stone-100 text-sm tracking-widest uppercase">Portal Ecclesia</h4>
            <p className="text-stone-500 text-[11px] leading-relaxed">
              © {new Date().getFullYear()} Plataforma Nacional Católica. Desenvolvido para a Conferência Nacional de Dioceses e Paróquias.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 items-center justify-center text-[11px] uppercase font-bold tracking-wider text-stone-500">
            <span className="hover:text-stone-300 cursor-pointer">Termo de Uso Canônico</span>
            <span>•</span>
            <span className="hover:text-stone-300 cursor-pointer">Segurança de Dados LGPD</span>
            <span>•</span>
            <span className="hover:text-stone-300 cursor-pointer">Suporte de Manutenção</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span className="text-[11px] text-stone-300 font-semibold uppercase">Versão de Liberação Estável v1.0.8</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
