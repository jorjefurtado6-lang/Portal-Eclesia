/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole =
  | 'admin'
  | 'editor_nacional'
  | 'editor_diocesano'
  | 'editor_paroquial'
  | 'redator' | 'assinante_premium'
  | 'usuario_comum';

export interface Parish {
  id: string;
  name: string;
  type: 'diocese' | 'paroquia' | 'comunidade' | 'seminario' | 'congregacao';
  dioceseId?: string; // If it's a parish/comm/sem/cong inside a diocese
  dioceseName?: string;
  parentName?: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  lat: number;
  lng: number;
  massTimes: string[];
  confessionTimes?: string[]; // Horários de Confissão as requested
  events: {
    id: string;
    title: string;
    date: string;
    time: string;
    description: string;
  }[];
  subscriptionActive: boolean;
  subscriptionTier: 'free' | 'premium';
  premiumBannerUrl?: string;
  photoGallery?: string[]; // Galeria de fotos as requested
  about?: string;
  pastor?: string; // Padre responsável (or Bispo if diocese)
  bishop?: string; // Name of the Bishop (bispo) as requested for dioceses
  patronSaint?: string; // Patron saint (padroeiro) as requested for parishes
  whatsapp?: string; // WhatsApp as requested
  siteUrl?: string; // Site as requested
  socialNetworks?: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
  }; // Redes sociais as requested
}

export interface NewsArticle {
  id: string;
  title: string;
  subtitle: string;
  content: string;
  author: string;
  category: 'noticias' | 'liturgia' | 'doutrina' | 'eventos' | 'diocesano' | 'paroquial';
  dioceseId?: string; // Optional filtering
  parishId?: string;  // Optional filtering
  tags: string[];
  date: string;
  views: number;
  clicks: number;
  approved: boolean;
  imagePlaceholderColor?: string;
  imageUrl?: string;
}

export interface AdSpot {
  id: string;
  title: string;
  position: 'national_top' | 'regional_sidebar' | 'parish_footer';
  dioceseId?: string; // If scoped to a diocese region
  parishId?: string;  // If scoped to a specific parish page
  companyName: string;
  imageUrl: string;
  linkUrl: string;
  views: number;
  clicks: number;
  status: 'active' | 'paused';
}

export interface AsaasPayment {
  id: string;
  value: number;
  paymentMethod: 'PIX' | 'CREDIT_CARD' | 'BOLETO';
  status: 'CONFIRMED' | 'PENDING' | 'OVERDUE';
  date: string;
  pixQrCode?: string;
}

export interface AsaasSubscription {
  id: string;
  parishId: string;
  parishName: string;
  status: 'ACTIVE' | 'PENDING' | 'OVERDUE';
  value: number;
  cycle: 'MENSAL' | 'ANUAL';
  paymentMethod: 'PIX' | 'CREDIT_CARD' | 'BOLETO';
  startDate: string;
  nextDueDate: string;
  payments: AsaasPayment[];
}
