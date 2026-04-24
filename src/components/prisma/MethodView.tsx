"use client";

import { PrismaTipografia } from "@/lib/prisma-types";

function cx(...xs: (string | false | null | undefined)[]) {
  return xs.filter(Boolean).join(" ");
}

const PILLARS = [
  ["Imparcialidade", "Mesma régua para todos os lados. Nenhuma área ou espectro recebe tratamento preferencial."],
  ["Fontes rastreáveis", "Toda matéria exibe de onde vem. Você sempre pode abrir a fonte original."],
  ["Correções abertas", "Erros são corrigidos com registro público. Nada é apagado silenciosamente."],
  ["Financiamento claro", "Quem paga pela operação está listado. Financiadores não influenciam edição."],
  ["Metodologia pública", "O cálculo do score e os critérios de inclusão estão descritos aqui."],
] as const;

const FLOW = [
  ["Coleta", "Monitoramos contínua e automaticamente as fontes aprovadas do diretório. Cada matéria entra no pipeline com seu URL, timestamp e veículo de origem."],
  ["Agrupamento", "Algoritmos identificam quando diferentes fontes cobrem o mesmo acontecimento, comparando entidades, datas e citações."],
  ["Cruzamento", "O sistema compara as afirmações centrais entre as fontes. Pontos concordantes somam pontos; divergências factuais acionam revisão editorial."],
  ["Score", "Cada matéria recebe uma nota de 0 a 100: reputação das fontes (40%), concordância entre elas (35%), transparência das evidências (15%) e histórico recente (10%)."],
  ["Publicação", "A matéria entra no feed com selo, fontes visíveis e, quando aplicável, sinalização explícita de divergência."],
  ["Correção", "Se uma informação é posteriormente desmentida, a matéria recebe nota de correção no topo e o score é recalculado."],
] as const;

export function MethodView({ onBack, typo }: { onBack: () => void; typo: PrismaTipografia }) {
  return (
    <div className={cx("meth", `typo--${typo}`)}>
      <div className="prof__top">
        <button className="btn btn--ghost" onClick={onBack}>← voltar ao feed</button>
        <span className="prof__crumb">Metodologia</span>
      </div>

      <header className="meth__hero">
        <div className="onb-eyebrow">Transparência</div>
        <h1 className="meth__title">Como verificamos cada notícia</h1>
        <p className="meth__lead">
          O Prisma não produz notícias — agrega. Nossa responsabilidade é decidir{" "}
          <em>o que entra</em>, <em>como é cruzado</em> e <em>o que você vê</em>.
          Abaixo, cada etapa está aberta ao escrutínio público.
        </p>
      </header>

      <section className="meth__pillars">
        {PILLARS.map(([t, d], i) => (
          <div key={t} className="pillar">
            <div className="pillar__num">0{i + 1}</div>
            <div>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="meth__flow">
        <h2 className="meth__h2">O fluxo de uma notícia</h2>
        <ol className="flow">
          {FLOW.map(([t, d], i) => (
            <li key={t} className="flow__step">
              <div className="flow__idx">{String(i + 1).padStart(2, "0")}</div>
              <div className="flow__body">
                <h4>{t}</h4>
                <p>{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="meth__score">
        <h2 className="meth__h2">O que significa cada faixa de score</h2>
        <ul className="scoretable">
          <li>
            <span className="scoretable__dot scoretable__dot--ok" />
            <strong>90–100</strong>
            <span>Alta confiabilidade — múltiplas fontes confirmam, evidências acessíveis.</span>
          </li>
          <li>
            <span className="scoretable__dot scoretable__dot--ok" />
            <strong>80–89</strong>
            <span>Confiável — cobertura consistente, poucas lacunas.</span>
          </li>
          <li>
            <span className="scoretable__dot scoretable__dot--warn" />
            <strong>70–79</strong>
            <span>Moderada — uma fonte principal ou evidência parcial; leia com atenção.</span>
          </li>
          <li>
            <span className="scoretable__dot scoretable__dot--low" />
            <strong>{"< 70"}</strong>
            <span>Não entra no feed padrão. Disponível apenas em busca ativa, com aviso.</span>
          </li>
        </ul>
      </section>

      <section className="meth__cta">
        <h2>Encontrou um erro?</h2>
        <p>Cada matéria tem um botão para sinalizar problema. Equipe editorial responde em até 48h e registros ficam públicos.</p>
        <button className="btn btn--primary" onClick={(e) => e.preventDefault()}>
          Ver registro de correções →
        </button>
      </section>
    </div>
  );
}
