/* ============================================================
   CONFIGURAÇÃO DO PRODUTO  (é só isto que muda de um produto pra outro)
   Tudo aqui também pode ser editado na tela  #/config  do app.
   ============================================================ */
window.MEMBROS_CONFIG = {
  versao: 1,
  produto: { slug: "saladas-no-pote", nome: "Saladas no Pote" },

  tema: {
    bg: "#F6F1E6",        // fundo da página
    card: "#FFFDF8",      // blocos / cartões
    ink: "#1D2B21",       // letra principal
    muted: "#5E675B",     // letra secundária
    primary: "#24532F",   // títulos, menu, botões escuros
    accent: "#E5572B",    // botão principal, destaques
    soft: "#EFE8D8",      // faixas suaves
    line: "#E4DCC9",      // bordas
    radius: 16,           // arredondamento dos blocos (px)
    padX: 16,             // margem lateral (px)
    gap: 12,              // espaço entre blocos (px)
    maxW: 1120,           // largura máxima no computador (px)
    fonte: "salada"       // salada | moderna | classica
  },

  home: {
    eyebrow: "Seu cardápio",
    headline: "Saladas que dão vontade",
    subheadline: "todo dia, sem enjoar",
    texto: "{n} receitas de saladas, potes, molhos e combinações. Busque pelo que tem na geladeira.",
    imagemHero: "assets/img/hero.webp",
    botao: "Explorar receitas",
    botao2: "Meus conteúdos",
    tituloLista: "Seu conteúdo",
    subtituloLista: "os guias do seu acesso"
  },

  /* como o aluno entra: "email", "telefone" ou "ambos" (os dois funcionam) */
  acesso: { login: "ambos" },

  /* player do YouTube */
  player: { controles: false },

  /* receitas do modelo, mostradas abaixo dos conteúdos, nos extras */
  receitas: { ativo: true, titulo: "Extras", subtitulo: "pra variar o cardápio" },

  /* faixa em destaque no topo da home (ex.: recomendação do dia) */
  destaque: { ativo: true, rotulo: "Recomendação do dia", extraId: "x-barriga" },

  /* conteúdos soltos que resolvem outros problemas (aparecem no destaque) */
  extras: [
    { id: "x-barriga", titulo: "Salada perfeita para secar a barriga", descricao: "Uma receita rápida para o dia a dia.",
      capa: "", tipo: "video", ref: "Per66BN_QZU" }
  ],

  /* status: "liberado" ou "bloqueado"  ·  preco só vale quando bloqueado */
  entregaveis: [
    { id: "guia-saladas", titulo: "Guia de saladas", descricao: "O passo a passo para montar saladas no pote que duram.",
      capa: "assets/img/guia-saladas.webp", status: "liberado", preco: "",
      itens: [
        { id: "v1", tipo: "video", titulo: "Vídeo 1", ref: "ZTVBLspNnKA" },
        { id: "v2", tipo: "video", titulo: "Vídeo 2", ref: "0148MGmPQ98" },
        { id: "v3", tipo: "video", titulo: "Vídeo 3", ref: "6i4Gu-7-gcw" },
        { id: "v4", tipo: "video", titulo: "Vídeo 4", ref: "YoS_PzFbzRQ" },
        { id: "v5", tipo: "video", titulo: "Vídeo 5", ref: "2fFJmr_31Lg" }
      ] },
    { id: "sabores-especiais", titulo: "Sabores especiais", descricao: "Combinações para sair do básico.",
      capa: "assets/img/sabores.webp", status: "liberado", preco: "",
      itens: [
        { id: "p1", tipo: "pdf", titulo: "PDF de exemplo (substitua pelo seu)", ref: "assets/pdf/exemplo.pdf" }
      ] },
    { id: "molhos-especiais", titulo: "Guia de molhos especiais", descricao: "Molhos que fazem toda a diferença.",
      capa: "assets/img/molhos.webp", status: "liberado", preco: "",
      itens: [
        { id: "v1", tipo: "video", titulo: "Vídeo 1", ref: "BLN-ZbZ2KQs" },
        { id: "v2", tipo: "video", titulo: "Vídeo 2", ref: "CaO17AfuW20" },
        { id: "v3", tipo: "video", titulo: "Vídeo 3", ref: "iTPNOZKJ_rw" },
        { id: "v4", tipo: "video", titulo: "Vídeo 4", ref: "8ryJyIg0qIo" },
        { id: "v5", tipo: "video", titulo: "Vídeo 5", ref: "q6_-vKGEYoQ" },
        { id: "v6", tipo: "video", titulo: "Vídeo 6", ref: "1jbFqjZrOBw" }
      ] },
    { id: "conserva-7-dias", titulo: "Conserva de 7 dias", descricao: "Como manter a salada fresca a semana toda.",
      capa: "assets/img/conserva.webp", status: "liberado", preco: "",
      itens: [
        { id: "v1", tipo: "video", titulo: "Como conservar a salada para a semana", ref: "XCes75z3bTg" }
      ] }
  ]
};
