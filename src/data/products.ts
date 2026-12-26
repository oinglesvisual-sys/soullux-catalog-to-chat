export type Product = {
  id: string;
  slug: string;
  nome: string;
  categoria: string;
  descricao: string;
  preco: number | null;
  precoAntigo?: number;
  cores: string[];
  tamanhos: string[];
  imagens: string[];
  destaque: boolean;
  ultimasPecas: boolean;
  status: "disponível" | "esgotado";
};
// Produtos provisórios: confirme estoque e preço antes da publicação.
// Fotos retiradas das publicações do Instagram @soulluxlingerie.
// A primeira imagem é a capa; as demais formam a galeria.
export const products: Product[] = [
  {
    id: "jade",
    slug: "conjunto-jade",
    nome: "Conjunto Jade",
    categoria: "Conjuntos",
    descricao:
      "Um toque de delicadeza para os seus dias. Conjunto de renda na cor branca. Composição e detalhes a confirmar pelo WhatsApp.",
    preco: 24.99,
    cores: ["Branco"],
    tamanhos: ["P", "M"],
    imagens: ["/produtos/conjunto-jade.svg"],
    destaque: true,
    ultimasPecas: false,
    status: "disponível",
  },
  {
    id: "desejo",
    slug: "conjunto-desejo",
    nome: "Conjunto Desejo",
    categoria: "Conjuntos",
    descricao:
      "Renda e elegância nos detalhes. Disponível em preto e vermelho, em tamanho único 38–42. Ajuste e disponibilidade a confirmar.",
    preco: null,
    cores: ["Preto", "Vermelho"],
    tamanhos: ["Único 38–42"],
    imagens: ["/produtos/conjunto-desejo-vermelho.svg", "/produtos/conjunto-desejo-preto.svg"],
    destaque: true,
    ultimasPecas: false,
    status: "disponível",
  },
  {
    id: "babydoll",
    slug: "babydoll-azul",
    nome: "Babydoll Azul",
    categoria: "Babydoll e pijamas",
    descricao:
      "Delicadeza para os momentos de descanso. Cor azul. Consulte tamanhos, composição e disponibilidade no WhatsApp.",
    preco: null,
    cores: ["Azul"],
    tamanhos: [],
    imagens: ["/produtos/babydoll-azul.svg"],
    destaque: false,
    ultimasPecas: false,
    status: "disponível",
  },
  {
    id: "calcinha",
    slug: "calcinha-de-renda",
    nome: "Calcinha de renda",
    categoria: "Calcinhas",
    descricao:
      "A beleza dos pequenos detalhes. Opções em preto, vermelho e branco. Consulte os tamanhos disponíveis no WhatsApp.",
    preco: 14.99,
    cores: ["Preto", "Vermelho", "Branco"],
    tamanhos: [],
    imagens: [],
    destaque: true,
    ultimasPecas: false,
    status: "disponível",
  },
  {
    id: "serenity",
    slug: "conjunto-azul-serenity",
    nome: "Conjunto Azul Serenity",
    categoria: "Conjuntos",
    descricao:
      "Um azul suave e cheio de charme. No momento esgotado. Fale com a gente para consultar uma possível reposição.",
    preco: null,
    cores: ["Azul"],
    tamanhos: ["G"],
    imagens: ["/produtos/conjunto-azul-serenity.svg"],
    destaque: false,
    ultimasPecas: false,
    status: "esgotado",
  },
];
export const categories = [
  "Todos",
  "Conjuntos",
  "Babydoll e pijamas",
  "Calcinhas",
  "Últimas peças",
];
