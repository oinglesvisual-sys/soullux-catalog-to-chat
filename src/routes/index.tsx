import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Heart,
  ShoppingBag,
  Search,
  SlidersHorizontal,
  MessageCircle,
  Truck,
  PackageCheck,
  Sparkles,
  Menu,
  Minus,
  Plus,
  Trash2,
  Instagram,
  Check,
  Flower2,
} from "lucide-react";
import { z } from "zod";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { products, categories, type Product } from "@/data/products";
import { store, HELP_MESSAGE } from "@/config/store";
import {
  price,
  money,
  filterProducts,
  validateVariation,
  bagTotal,
  orderMessage,
  individualMessage,
  whatsappLink,
  orderCode,
  customerSchema,
  type BagItem,
  type Customer,
} from "@/lib/shop";
const searchSchema = z.object({
  q: z.string().optional(),
  categoria: z.string().optional(),
  cor: z.string().optional(),
  tamanho: z.string().optional(),
});
export const Route = createFileRoute("/")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "SoulLux Lingerie | Delicadeza que veste a sua essência" },
      {
        name: "description",
        content:
          "Conjuntos de renda, babydolls e calcinhas. Conheça a SoulLux Lingerie, escolha suas peças e finalize seu pedido com atendimento personalizado pelo WhatsApp.",
      },
      { property: "og:title", content: "SoulLux Lingerie" },
      {
        property: "og:description",
        content:
          "Delicadeza que veste a sua essência. Conheça nosso catálogo e peça pelo WhatsApp.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Shop,
});
function Placeholder({ product, hero = false }: { product: Product; hero?: boolean }) {
  return product.imagens[0] ? (
    <img
      className="product-photo"
      src={product.imagens[0]}
      alt={`${product.nome}, lingerie SoulLux`}
      loading={hero ? "eager" : "lazy"}
      fetchPriority={hero ? "high" : "auto"}
    />
  ) : (
    <div className={`photo-placeholder ${hero ? "hero-placeholder" : ""}`} data-tone={product.id}>
      <div className="placeholder-frame">
        <Flower2 strokeWidth={0.8} />
        <span className="placeholder-name">{product.nome}</span>
        <span className="placeholder-note">FOTO REAL EM BREVE</span>
      </div>
    </div>
  );
}
function Picker({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  const display =
    label === "Filtrar por cor"
      ? `Cor: ${value.toLowerCase()}`
      : label === "Filtrar por tamanho"
        ? `Tamanho: ${value === "Todos" ? "todos" : value}`
        : value;
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="filter-select">
        <SelectValue placeholder={label}>{display}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {o}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
const initialCustomer: Customer = {
  nome: "",
  entrega: "Entrega",
  cidade: "",
  bairro: "",
  pagamento: "",
  observacao: "",
};
function Shop() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const [product, setProduct] = useState<Product | null>(null);
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [gallery, setGallery] = useState(0);
  const [bag, setBag] = useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [variationError, setVariationError] = useState("");
  const [notice, setNotice] = useState("");
  const [setupMessage, setSetupMessage] = useState<string | null>(null);
  const [customer, setCustomer] = useState<Customer>(initialCustomer);
  const [formError, setFormError] = useState("");
  const [code, setCode] = useState("");
  const filtered = filterProducts(search.q, search.categoria, search.cor, search.tamanho);
  const count = bag.reduce((n, i) => n + i.quantidade, 0);
  const unknown = bag.some((i) => products.find((p) => p.id === i.productId)?.preco === null);
  const setFilter = (key: "q" | "categoria" | "cor" | "tamanho", value: string) =>
    navigate({
      to: ".",
      search: (prev) => ({ ...prev, [key]: value || undefined }),
      replace: true,
      resetScroll: false,
    });
  const send = (message: string) => {
    const link = whatsappLink(message);
    if (link) window.open(link, "_blank", "noopener,noreferrer");
    else setSetupMessage(message);
  };
  const openProduct = (p: Product) => {
    setColor("");
    setSize("");
    setQuantity(1);
    setGallery(0);
    setVariationError("");
    setProduct(p);
  };
  const add = () => {
    if (!product) return;
    const error = validateVariation(product, { cor: color, tamanho: size, quantidade: quantity });
    if (error) {
      setVariationError(error);
      return;
    }
    const existing = bag.find(
      (i) => i.productId === product.id && i.cor === color && i.tamanho === size,
    );
    if (existing && existing.quantidade + quantity > 99) {
      setVariationError("O limite é de 99 unidades por variação.");
      return;
    }
    setBag((prev) =>
      existing
        ? prev.map((i) => (i === existing ? { ...i, quantidade: i.quantidade + quantity } : i))
        : [...prev, { productId: product.id, cor: color, tamanho: size, quantidade: quantity }],
    );
    setProduct(null);
    setNotice("Peça adicionada à sacola.");
    setBagOpen(true);
  };
  const buy = () => {
    if (!product) return;
    try {
      send(individualMessage(product, { cor: color, tamanho: size, quantidade: quantity }));
    } catch (e) {
      setVariationError(e instanceof Error ? e.message : "Confira as opções.");
    }
  };
  const finish = () => {
    const result = customerSchema.safeParse(customer);
    if (!result.success) {
      setFormError(result.error.issues[0]?.message ?? "Confira seus dados.");
      return;
    }
    try {
      const nextCode = code || orderCode();
      setCode(nextCode);
      setFormError("");
      send(orderMessage(bag, result.data, nextCode));
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "Confira a sacola.");
    }
  };
  const updateCustomer = (key: keyof Customer, value: string) =>
    setCustomer((prev) => ({ ...prev, [key]: value }));
  const heroProduct = products.find((p) => p.id === "jade")!;
  const sections = [
    ["Início", "inicio"],
    ["Catálogo", "catalogo"],
    ["Como comprar", "como-comprar"],
    ["Tamanhos", "tamanhos"],
    ["Dúvidas", "duvidas"],
  ];
  return (
    <>
      <a className="skip-link" href="#catalogo">
        Pular para o catálogo
      </a>
      <div className="topbar">
        Pedidos pelo WhatsApp <span>•</span> Atendimento personalizado
      </div>
      <header className="site-header">
        <div className="header-inner">
          <button
            className="icon-button mobile-menu"
            aria-label="Abrir menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={22} />
          </button>
          <a href="#inicio" className="wordmark" aria-label="SoulLux, início">
            SOULLUX
            <span>
              LINGERIE <i>✧</i>
            </span>
          </a>
          <nav aria-label="Menu principal">
            {sections.map(([label, id]) => (
              <a key={id} href={`#${id}`}>
                {label}
              </a>
            ))}
          </nav>
          <button
            className="bag-button"
            aria-label={`Abrir sacola, ${count} itens`}
            onClick={() => setBagOpen(true)}
          >
            <ShoppingBag size={22} />
            <span className="bag-label">Sua sacola</span>
            <b>{count}</b>
          </button>
        </div>
      </header>
      <main id="inicio">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <span /> FEITA PARA VOCÊ, EM CADA DETALHE
            </div>
            <h1>
              Delicadeza que veste a sua <em>essência.</em>
            </h1>
            <div className="gold-line" />
            <p>
              Conjuntos de renda, babydolls e calcinhas para você se sentir linda nos detalhes.
              Escolha no site e finalize pelo WhatsApp.
            </p>
            <div className="hero-actions">
              <a className="primary-button" href="#catalogo">
                Ver o catálogo <ArrowRight size={18} />
              </a>
              <button className="outline-button" onClick={() => send(HELP_MESSAGE)}>
                <MessageCircle size={18} /> Pedir ajuda no WhatsApp
              </button>
            </div>
            <span className="hero-footnote">
              <Heart size={14} /> Para se sentir bem. Para ser você.
            </span>
          </div>
          <div className="hero-art">
            <div className="hero-image">
              <Placeholder product={heroProduct} hero />
              <div className="hero-image-caption">
                <span>O encanto mora nos detalhes</span>
                <span>SOULLUX · LINGERIE</span>
              </div>
            </div>
            <div className="hero-seal">
              delicadeza
              <Flower2 size={24} strokeWidth={1} />
              <em>que abraça</em>
            </div>
          </div>
        </section>
        <div className="trust-strip">
          <span>
            <Heart /> Escolhidas com carinho
          </span>
          <span>
            <MessageCircle /> Atendimento de verdade
          </span>
          <span>
            <PackageCheck /> Cada detalhe importa
          </span>
        </div>
        <section className="category-section page-width" aria-label="Escolha por categoria">
          <div className="category-intro">
            <span className="eyebrow">ENCONTRE A SUA PEÇA</span>
            <h2>Um carinho para cada momento.</h2>
          </div>
          <div className="category-grid">
            {categories.slice(1).map((c, index) => (
              <a
                href="#catalogo"
                className="category-tile"
                key={c}
                onClick={() => void setFilter("categoria", c)}
              >
                <span className={`category-symbol symbol-${index}`}>
                  <Flower2 strokeWidth={0.9} />
                </span>
                <span>{c}</span>
                <ArrowRight size={16} />
              </a>
            ))}
          </div>
        </section>
        <section className="catalog page-width" id="catalogo">
          <div className="section-heading">
            <div>
              <span className="eyebrow">SEU PRÓXIMO FAVORITO</span>
              <h2>
                Nosso catálogo<span className="heading-dot">.</span>
              </h2>
            </div>
            <span className="collection-note">Peças delicadas. Escolhas que são suas.</span>
          </div>
          <div className="catalog-toolbar">
            <label className="search-field">
              <Search size={19} />
              <input
                aria-label="Buscar peça"
                placeholder="Qual peça você procura?"
                maxLength={100}
                value={search.q ?? ""}
                onChange={(e) => void setFilter("q", e.target.value)}
              />
            </label>
            <div className="filter-row">
              <SlidersHorizontal size={18} />
              <Picker
                label="Filtrar por cor"
                value={search.cor ?? "Todas"}
                options={["Todas", "Branco", "Preto", "Vermelho", "Azul"]}
                onChange={(v) => void setFilter("cor", v)}
              />
              <Picker
                label="Filtrar por tamanho"
                value={search.tamanho ?? "Todos"}
                options={["Todos", "P", "M", "G", "Único 38–42"]}
                onChange={(v) => void setFilter("tamanho", v)}
              />
            </div>
          </div>
          <div className="catalog-tabs" aria-label="Categorias do catálogo">
            {categories.map((c) => (
              <button
                key={c}
                className={(search.categoria ?? "Todos") === c ? "active" : ""}
                aria-pressed={(search.categoria ?? "Todos") === c}
                onClick={() => void setFilter("categoria", c)}
              >
                {c}
              </button>
            ))}
            <span className="result-count" aria-live="polite">
              {filtered.length} peças
            </span>
          </div>
          <div className="product-grid">
            {filtered.map((p) => (
              <article className="product-card" key={p.id} aria-label={p.nome}>
                <button
                  className="product-image-button"
                  aria-label={`Ver detalhes de ${p.nome}`}
                  onClick={() => openProduct(p)}
                >
                  <Placeholder product={p} />
                  {p.status === "esgotado" ? (
                    <span className="product-badge sold-out">Esgotado</span>
                  ) : p.ultimasPecas ? (
                    <span className="product-badge">Últimas peças</span>
                  ) : p.destaque ? (
                    <span className="product-badge">Escolha SoulLux</span>
                  ) : null}
                  <span className="image-arrow">
                    <ArrowRight size={18} />
                  </span>
                </button>
                <div className="product-info">
                  <span className="product-category">{p.categoria}</span>
                  <h3>{p.nome}</h3>
                  <div className="product-variations">
                    <span className="swatches">
                      {p.cores.map((c) => (
                        <span key={c} className="swatch" data-color={c} title={c} />
                      ))}
                    </span>
                    <span>
                      {p.tamanhos.length ? p.tamanhos.join(" / ") : "Tamanhos a confirmar"}
                    </span>
                  </div>
                  <div className="product-bottom">
                    <div>
                      {p.precoAntigo && <del>{money(p.precoAntigo)}</del>}
                      <strong>{price(p.preco)}</strong>
                    </div>
                    <button
                      aria-label={`Detalhes de ${p.nome}`}
                      className="details-button"
                      onClick={() => openProduct(p)}
                    >
                      {p.status === "esgotado" ? "Avise-me" : "Ver detalhes"}
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {!filtered.length && (
            <div className="empty-state">
              <Flower2 />
              <h3>Nenhuma peça por aqui ainda.</h3>
              <p>Tente outra busca ou fale com a gente para encontrar a sua.</p>
              <button
                className="outline-button"
                onClick={() => void navigate({ to: ".", search: {}, resetScroll: false })}
              >
                Limpar filtros
              </button>
            </div>
          )}
          <p className="catalog-disclaimer">
            Um catálogo em construção, com todo o carinho. Fotos reais em breve. Estoque e preços
            sujeitos à confirmação.
          </p>
        </section>
        <section className="how-section" id="como-comprar">
          <div className="page-width">
            <div className="center-heading">
              <span className="eyebrow">SIMPLES, PRÓXIMO E DO SEU JEITO</span>
              <h2>Da sua escolha ao nosso cuidado.</h2>
              <p>Você escolhe com calma. A gente cuida do resto com você.</p>
            </div>
            <div className="steps">
              {[
                ["01", "Escolha sua peça", "Explore o catálogo e encontre o que combina com você."],
                ["02", "Coloque na sacola", "Selecione a cor, o tamanho e a quantidade desejada."],
                ["03", "Envie pelo WhatsApp", "Seu pedido vai prontinho para o nosso atendimento."],
                [
                  "04",
                  "Aguarde a confirmação",
                  "Confirmamos estoque, entrega e pagamento com você.",
                ],
              ].map(([n, title, text]) => (
                <div className="step" key={n}>
                  <span className="step-number">{n}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="size-section page-width" id="tamanhos">
          <div>
            <span className="eyebrow">O MELHOR AJUSTE É O SEU</span>
            <h2>
              Na dúvida sobre
              <br />o tamanho?
            </h2>
            <p>Cada corpo é único. Vamos encontrar juntas a peça que faz você se sentir bem.</p>
            <button className="outline-button" onClick={() => send(HELP_MESSAGE)}>
              <MessageCircle size={18} /> Me ajude a escolher
            </button>
          </div>
          <div className="size-guide">
            <div className="size-guide-title">
              <span>Guia de tamanhos</span>
              <span>SOULLUX</span>
            </div>
            {["P", "M", "G", "Único 38–42"].map((s) => (
              <div className="size-guide-row" key={s}>
                <strong>{s}</strong>
                <span>Medidas a confirmar no atendimento</span>
              </div>
            ))}
            <p>
              Guia provisório. Os tamanhos variam conforme a peça. Consulte medidas e ajuste pelo
              WhatsApp antes de pedir.
            </p>
          </div>
        </section>
        <section className="faq-section page-width" id="duvidas">
          <div className="center-heading">
            <span className="eyebrow">PODE PERGUNTAR</span>
            <h2>Um pouco mais de tranquilidade.</h2>
            <p>Informações provisórias — confirme as condições no atendimento.</p>
          </div>
          <div className="faq-list">
            {[
              [
                "Como confirmo se a peça está disponível?",
                "O catálogo é provisório. Envie seu pedido pelo WhatsApp para confirmar o estoque, a cor e o tamanho antes de concluir a compra.",
              ],
              [
                "Como funcionam a entrega e o frete?",
                "Informe sua cidade e bairro. Área de atendimento, prazo, retirada e valor do frete serão combinados pelo WhatsApp; ainda não há condições confirmadas.",
              ],
              [
                "Quais são as formas de pagamento?",
                "Informe sua preferência no pedido. As formas aceitas e as condições de pagamento serão confirmadas no atendimento.",
              ],
              [
                "Como funciona a troca?",
                "A política de troca está a confirmar. Consulte condições e orientações pelo WhatsApp antes da compra, sem prejuízo dos seus direitos legais.",
              ],
              [
                "Como a minha peça será embalada?",
                "Os detalhes da embalagem estão a confirmar. Se tiver alguma preferência, conte para a gente no atendimento.",
              ],
            ].map(([q, answer]) => (
              <details key={q}>
                <summary>
                  {q}
                  <Plus size={18} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="contact-band">
          <Flower2 size={35} strokeWidth={0.8} />
          <h2>Seu momento de se escolher.</h2>
          <p>Uma dúvida, um detalhe, uma escolha. Estamos aqui para você.</p>
          <button className="primary-button" onClick={() => send(HELP_MESSAGE)}>
            Vamos conversar <MessageCircle size={18} />
          </button>
        </section>
      </main>
      <footer>
        <div className="page-width footer-inner">
          <div>
            <a href="#inicio" className="wordmark">
              SOULLUX
              <span>
                LINGERIE <i>✧</i>
              </span>
            </a>
            <p>Delicadeza que veste a sua essência.</p>
          </div>
          <div>
            <span className="footer-label">PERTO DE VOCÊ</span>
            <a
              href={`https://www.instagram.com/${store.instagram}/`}
              target="_blank"
              rel="noreferrer"
            >
              <Instagram size={17} /> @{store.instagram}
            </a>
            <button onClick={() => send(HELP_MESSAGE)}>
              <MessageCircle size={17} /> Atendimento pelo WhatsApp
            </button>
            <p>{store.city} · Atendimento a combinar</p>
          </div>
          <div>
            <span className="footer-label">FEITO COM CUIDADO</span>
            <p>
              Estoque, frete e total final
              <br />
              confirmados pelo WhatsApp.
            </p>
            <span className="footer-heart">
              <Heart size={16} /> Para você, com carinho.
            </span>
          </div>
        </div>
        <div className="footer-bottom">
          © {new Date().getFullYear()} SoulLux Lingerie. Todos os direitos reservados.
        </div>
      </footer>
      <button
        className="floating-whatsapp"
        aria-label="Conversar pelo WhatsApp"
        onClick={() => send(HELP_MESSAGE)}
      >
        <MessageCircle size={25} />
      </button>
      {hydrated && (
        <span className="sr-only" data-testid="shop-ready">
          Catálogo pronto
        </span>
      )}
      <div className="sr-only" role="status">
        {notice}
      </div>
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="mobile-nav-sheet">
          <SheetTitle>SOULLUX</SheetTitle>
          <SheetDescription>Explore a SoulLux</SheetDescription>
          <nav>
            {sections.map(([label, id]) => (
              <a key={id} href={`#${id}`} onClick={() => setMenuOpen(false)}>
                {label}
                <ArrowRight size={18} />
              </a>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
      <Dialog
        open={product !== null}
        onOpenChange={(open) => {
          if (!open) setProduct(null);
        }}
      >
        <DialogContent className="product-dialog">
          {product && (
            <>
              <div className="detail-gallery">
                {product.imagens[gallery] ? (
                  <img
                    className="product-photo"
                    src={product.imagens[gallery]}
                    alt={`${product.nome}, foto ${gallery + 1}`}
                  />
                ) : (
                  <Placeholder product={product} />
                )}
                {product.imagens.length > 1 && (
                  <div className="gallery-thumbs">
                    {product.imagens.map((url, index) => (
                      <button
                        aria-label={`Ver foto ${index + 1}`}
                        aria-pressed={gallery === index}
                        key={url}
                        onClick={() => setGallery(index)}
                      >
                        <img src={url} alt="" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="detail-info">
                <span className="eyebrow">{product.categoria}</span>
                <DialogTitle className="detail-title">{product.nome}</DialogTitle>
                <strong className="detail-price">{price(product.preco)}</strong>
                <DialogDescription>{product.descricao}</DialogDescription>
                {product.status === "esgotado" ? (
                  <>
                    <p className="stock-note">Esta peça está esgotada no momento.</p>
                    <button
                      className="primary-button"
                      onClick={() =>
                        send(
                          `Olá! Vim pelo site da SoulLux. Gostaria de saber quando o ${product.nome} estará disponível novamente. Pode me avisar pelo WhatsApp?`,
                        )
                      }
                    >
                      Avise-me no WhatsApp <MessageCircle size={18} />
                    </button>
                  </>
                ) : (
                  <>
                    <fieldset>
                      <legend>
                        Cor <span>· escolha uma opção</span>
                      </legend>
                      <div className="variation-options">
                        {product.cores.map((c) => (
                          <button
                            key={c}
                            className={color === c ? "selected" : ""}
                            aria-pressed={color === c}
                            onClick={() => {
                              setColor(c);
                              setVariationError("");
                            }}
                          >
                            <span className="swatch" data-color={c} />
                            {c}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend>
                        Tamanho <span>· escolha uma opção</span>
                      </legend>
                      <div className="variation-options">
                        {product.tamanhos.map((s) => (
                          <button
                            key={s}
                            className={size === s ? "selected" : ""}
                            aria-pressed={size === s}
                            onClick={() => {
                              setSize(s);
                              setVariationError("");
                            }}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                      {!product.tamanhos.length && (
                        <p className="stock-note">
                          Os tamanhos desta peça ainda precisam ser confirmados. Consulte antes de
                          adicionar à sacola.
                        </p>
                      )}
                    </fieldset>
                    <div className="detail-quantity">
                      <div>
                        <span>Quantidade</span>
                        <div className="quantity-control">
                          <button
                            aria-label="Diminuir quantidade"
                            disabled={quantity <= 1}
                            onClick={() => setQuantity((q) => q - 1)}
                          >
                            <Minus size={15} />
                          </button>
                          <output>{quantity}</output>
                          <button
                            aria-label="Aumentar quantidade"
                            disabled={quantity >= 99}
                            onClick={() => setQuantity((q) => q + 1)}
                          >
                            <Plus size={15} />
                          </button>
                        </div>
                      </div>
                      <div>
                        <span>Subtotal</span>
                        <strong>
                          {product.preco === null ? "A confirmar" : money(product.preco * quantity)}
                        </strong>
                      </div>
                    </div>
                    <p className="freight-note">
                      <Truck size={16} /> Frete a confirmar no WhatsApp
                    </p>
                    {variationError && (
                      <p className="form-error" role="alert">
                        {variationError}
                      </p>
                    )}
                    {product.tamanhos.length ? (
                      <>
                        <button className="primary-button" onClick={add}>
                          <ShoppingBag size={18} />
                          Adicionar à sacola
                        </button>
                        <button className="outline-button" onClick={buy}>
                          <MessageCircle size={18} />
                          Comprar pelo WhatsApp
                        </button>
                      </>
                    ) : (
                      <button
                        className="primary-button"
                        onClick={() =>
                          send(
                            `Olá! Vim pelo site da SoulLux. Gostaria de consultar os tamanhos e a disponibilidade de ${product.nome}, na cor ${color || "a escolher"}.`,
                          )
                        }
                      >
                        Consultar tamanhos no WhatsApp <MessageCircle size={18} />
                      </button>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      <Sheet open={bagOpen} onOpenChange={setBagOpen}>
        <SheetContent className="bag-sheet">
          <SheetTitle className="bag-title">
            Sua sacola <span>{count}</span>
          </SheetTitle>
          <SheetDescription>Suas escolhas, com todo o carinho.</SheetDescription>
          {!bag.length ? (
            <div className="bag-empty">
              <ShoppingBag size={42} strokeWidth={1} />
              <h3>A sua sacola espera por você.</h3>
              <p>Escolha uma peça e adicione um pouco de delicadeza ao seu dia.</p>
              <button className="primary-button" onClick={() => setBagOpen(false)}>
                Explorar o catálogo <ArrowRight size={18} />
              </button>
            </div>
          ) : (
            <>
              <div className="bag-items">
                {bag.map((item, index) => {
                  const p = products.find((v) => v.id === item.productId)!;
                  return (
                    <article
                      className="bag-item"
                      key={`${item.productId}-${item.cor}-${item.tamanho}`}
                    >
                      <div className="bag-image">
                        <Placeholder product={p} />
                      </div>
                      <div>
                        <h3>{p.nome}</h3>
                        <p>
                          {item.cor} · {item.tamanho}
                        </p>
                        <strong>
                          {p.preco === null ? "A confirmar" : money(p.preco * item.quantidade)}
                        </strong>
                        <div className="quantity-control">
                          <button
                            aria-label={`Diminuir ${p.nome}`}
                            disabled={item.quantidade <= 1}
                            onClick={() =>
                              setBag((prev) =>
                                prev.map((i, n) =>
                                  n === index ? { ...i, quantidade: i.quantidade - 1 } : i,
                                ),
                              )
                            }
                          >
                            <Minus size={14} />
                          </button>
                          <output>{item.quantidade}</output>
                          <button
                            aria-label={`Aumentar ${p.nome}`}
                            disabled={item.quantidade >= 99}
                            onClick={() =>
                              setBag((prev) =>
                                prev.map((i, n) =>
                                  n === index ? { ...i, quantidade: i.quantidade + 1 } : i,
                                ),
                              )
                            }
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                      <button
                        className="remove-item"
                        aria-label={`Remover ${p.nome}`}
                        onClick={() => setBag((prev) => prev.filter((_, n) => n !== index))}
                      >
                        <Trash2 size={17} />
                      </button>
                    </article>
                  );
                })}
              </div>
              <div className="bag-total">
                <span>{unknown ? "Subtotal conhecido" : "Subtotal"}</span>
                <strong>{money(bagTotal(bag))}</strong>
              </div>
              {unknown && (
                <p className="stock-note">
                  Há peças com preço a confirmar. O total final será combinado no atendimento.
                </p>
              )}
              <p className="freight-note">
                <Truck size={16} />
                Frete a confirmar no WhatsApp
              </p>
              <form
                className="order-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  finish();
                }}
                noValidate
              >
                <h3>Como podemos te atender?</h3>
                <label>
                  Seu nome
                  <input
                    maxLength={100}
                    autoComplete="name"
                    value={customer.nome}
                    onChange={(e) => updateCustomer("nome", e.target.value)}
                    placeholder="Como você se chama?"
                    required
                  />
                </label>
                <fieldset>
                  <legend>Recebimento</legend>
                  <div className="variation-options">
                    {(["Entrega", "Retirada"] as const).map((v) => (
                      <button
                        type="button"
                        key={v}
                        aria-pressed={customer.entrega === v}
                        className={customer.entrega === v ? "selected" : ""}
                        onClick={() => updateCustomer("entrega", v)}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </fieldset>
                {customer.entrega === "Entrega" && (
                  <div className="form-columns">
                    <label>
                      Cidade
                      <input
                        maxLength={150}
                        value={customer.cidade}
                        onChange={(e) => updateCustomer("cidade", e.target.value)}
                        required
                      />
                    </label>
                    <label>
                      Bairro
                      <input
                        maxLength={150}
                        value={customer.bairro}
                        onChange={(e) => updateCustomer("bairro", e.target.value)}
                        required
                      />
                    </label>
                  </div>
                )}
                <div>
                  <label id="payment-label">Pagamento preferido</label>
                  <Picker
                    label="Pagamento preferido"
                    value={customer.pagamento}
                    options={["Pix", "Cartão", "Dinheiro", "Combinar no atendimento"]}
                    onChange={(v) => updateCustomer("pagamento", v)}
                  />
                  <small>Preferência sujeita à confirmação das formas aceitas.</small>
                </div>
                <label>
                  Observação <span>(opcional)</span>
                  <textarea
                    maxLength={500}
                    rows={2}
                    value={customer.observacao}
                    onChange={(e) => updateCustomer("observacao", e.target.value)}
                    placeholder="Algum detalhe que gostaria de nos contar?"
                  />
                </label>
                {formError && (
                  <p className="form-error" role="alert">
                    {formError}
                  </p>
                )}
                <button className="primary-button" type="submit">
                  <MessageCircle size={18} /> Enviar pedido pelo WhatsApp
                </button>
                <p className="order-note">
                  O envio não confirma a compra. Aguarde a confirmação de estoque, entrega e
                  pagamento.
                </p>
              </form>
            </>
          )}
        </SheetContent>
      </Sheet>
      <Dialog
        open={setupMessage !== null}
        onOpenChange={(open) => {
          if (!open) setSetupMessage(null);
        }}
      >
        <DialogContent className="setup-dialog">
          <DialogTitle>Seu pedido está preparado</DialogTitle>
          <DialogDescription>
            O número de WhatsApp da SoulLux ainda não foi configurado. Esta é uma prévia da
            mensagem; nenhum pedido foi enviado.
          </DialogDescription>
          <pre data-testid="whatsapp-message">{setupMessage}</pre>
          <button
            className="primary-button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(setupMessage ?? "");
                setNotice("Mensagem copiada.");
              } catch {
                setNotice("Selecione a mensagem para copiar.");
              }
            }}
          >
            Copiar mensagem <Check size={18} />
          </button>
          <p className="order-note" role="status">
            {notice === "Mensagem copiada."
              ? notice
              : "Aguardando o número real da loja para ativar o envio."}
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
