/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { UserRole } from '../types';
import { Shield, BookOpen, MapPin, CreditCard, Key, Settings, Sparkles } from 'lucide-react';

interface HeaderProps {
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  currentTab: 'news' | 'directory' | 'liturgia' | 'asaas' | 'dashboard';
  onChangeTab: (tab: 'news' | 'directory' | 'liturgia' | 'asaas' | 'dashboard') => void;
}

export default function Header({
  currentRole,
  onChangeRole,
  currentTab,
  onChangeTab
}: HeaderProps) {
  const roleLabels: Record<UserRole, { label: string; color: string; desc: string }> = {
    usuario_comum: {
      label: 'Usuário Comum / Fiel',
      color: 'bg-slate-100 text-slate-800 border-slate-300',
      desc: 'Navega e assina canais locais.'
    },
    redator: {
      label: 'Redator Diocesano',
      color: 'bg-sky-50 text-sky-800 border-sky-200',
      desc: 'Escreve rascunhos pendentes de aprovação.'
    },
    editor_paroquial: {
      label: 'Editor Paroquial',
      color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      desc: 'Edita horários e avisos da Paróquia da Consolação.'
    },
    editor_diocesano: {
      label: 'Editor Diocesano',
      color: 'bg-purple-50 text-purple-800 border-purple-200',
      desc: 'Modifica dados de sua Diocese.'
    },
    editor_nacional: {
      label: 'Editor Nacional',
      color: 'bg-amber-50 text-amber-800 border-amber-200',
      desc: 'Publica notícias globais e aprova rascunhos.'
    },
    admin: {
      label: 'Administrador Geral',
      color: 'bg-rose-50 text-rose-800 border-rose-200',
      desc: 'Acesso total, AdServer e financeiro Asaas.'
    },
    assinante_premium: {
      label: 'Assinante Premium (Paróquia)',
      color: 'bg-yellow-50 text-yellow-800 border-yellow-200',
      desc: 'Acesso a recursos de destaque e faturamento.'
    }
  };

  return (
    <header className="border-b border-stone-200 bg-stone-50/90 backdrop-blur-md sticky top-0 z-50 shadow-sm" id="main_header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-3 gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-red-800 rounded-lg shadow-md flex items-center justify-center">
              <span className="text-stone-100 font-serif font-bold text-lg tracking-wider">✝</span>
            </div>
            <div>
              <h1 className="text-xl font-serif font-bold text-stone-900 tracking-tight flex items-center gap-2">
                CAR Conectada
                <span className="text-xs font-sans px-2 py-0.5 bg-amber-500/10 text-amber-800 font-semibold rounded-full border border-amber-500/20">
                  Plataforma Nacional
                </span>
              </h1>
              <p className="text-xs text-stone-500 font-sans font-medium">Portal nacional de notícias e diretório da Igreja Católica</p>
            </div>
          </div>

          {/* Role Switcher Sandbox (Clearly visible for direct testing) */}
          <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-2.5 flex flex-col md:flex-row items-start md:items-center gap-2 max-w-lg shadow-inner">
            <div className="flex items-center gap-1.5 text-amber-800 font-sans">
              <Shield size={16} className="text-amber-700" />
              <span className="text-xs font-semibold uppercase tracking-wider">Simular Acesso:</span>
            </div>
            <div className="flex flex-wrap gap-1">
              <select
                id="role_select"
                value={currentRole}
                onChange={(e) => onChangeRole(e.target.value as UserRole)}
                className="text-xs bg-white border border-stone-300 text-stone-800 font-medium rounded-md px-2.5 py-1.5 focus:ring-1 focus:ring-amber-500 outline-none cursor-pointer"
              >
                {Object.entries(roleLabels).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value.label}
                  </option>
                ))}
              </select>
              <div className="hidden lg:block text-[10px] text-stone-500 max-w-[200px] leading-tight mt-1 ml-1 font-medium">
                {roleLabels[currentRole].desc}
              </div>
            </div>
          </div>

        </div>

        {/* Tab Navigation System */}
        <div className="flex overflow-x-auto scroller-hidden border-t border-stone-200 mt-2">
          <nav className="flex space-x-6 py-2.5 -mb-px">
            <button
              id="tab_news"
              onClick={() => onChangeTab('news')}
              className={`flex items-center gap-2 py-1.5 px-3 text-sm font-semibold rounded-lg font-sans transition-all cursor-pointer ${
                currentTab === 'news'
                  ? 'bg-red-800 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
              }`}
            >
              <BookOpen size={16} />
              Portal G1-Católico
            </button>

            <button
              id="tab_directory"
              onClick={() => onChangeTab('directory')}
              className={`flex items-center gap-2 py-1.5 px-3 text-sm font-semibold rounded-lg font-sans transition-all cursor-pointer ${
                currentTab === 'directory'
                  ? 'bg-red-800 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
              }`}
            >
              <MapPin size={16} />
              Diretório & Geolocalização
            </button>

            <button
              id="tab_liturgia"
              onClick={() => onChangeTab('liturgia')}
              className={`flex items-center gap-2 py-1.5 px-3 text-sm font-semibold rounded-lg font-sans transition-all cursor-pointer ${
                currentTab === 'liturgia'
                  ? 'bg-red-800 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
              }`}
            >
              <Sparkles size={16} className="text-amber-500" />
              Liturgia Diária (Gemini)
            </button>

            <button
              id="tab_asaas"
              onClick={() => onChangeTab('asaas')}
              className={`flex items-center gap-2 py-1.5 px-3 text-sm font-semibold rounded-lg font-sans transition-all cursor-pointer ${
                currentTab === 'asaas'
                  ? 'bg-red-800 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
              }`}
            >
              <CreditCard size={16} />
              Moeda / Asaas Billing
            </button>

            <button
              id="tab_dashboard"
              onClick={() => onChangeTab('dashboard')}
              className={`flex items-center gap-2 py-1.5 px-3 text-sm font-semibold rounded-lg font-sans transition-all cursor-pointer ${
                currentTab === 'dashboard'
                  ? 'bg-red-800 text-white shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/50'
              }`}
            >
              <Settings size={16} />
              Painel de Controle
              <span className="text-[10px] uppercase px-1.5 py-0.2 bg-stone-200 text-stone-700 font-bold rounded">
                Simulado
              </span>
            </button>
          </nav>
        </div>

      </div>
    </header>
  );
}
