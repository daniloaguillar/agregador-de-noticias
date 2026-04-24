export interface PrismaClaim {
  texto: string;
  status: "verificado" | "em-analise" | "divergente";
  fontes: number;
}

export interface PrismaDivergencia {
  titulo: string;
  resumo: string;
  posicoes: { fonte: string; posicao: string }[];
}

export interface PrismaFonte {
  nome: string;
  sigla: string;
  score: number;
  tipo: string;
}

export interface PrismaCategoria {
  id: string;
  nome: string;
}

export interface PrismaNoticia {
  id: string;
  categoria: string;
  titulo: string;
  subtitulo?: string;
  autor: string;
  data: string;
  leitura: string;
  destaque?: boolean;
  corpo?: string[];
  fontes: string[];
  score: number;
  claims?: PrismaClaim[];
  divergencia?: PrismaDivergencia | null;
  url?: string;
}

export type PrismaRoute = "feed" | "perfil" | "fontes" | "metodologia";
export type PrismaLayout = "masonry" | "grid" | "lista";
export type PrismaTipografia = "serif" | "sans";
export type PrismaTema = "light" | "dark";
export type PrismaIntensidade = "discreta" | "media" | "forte";
export type PrismaDensidade = "confortavel" | "compacto";
