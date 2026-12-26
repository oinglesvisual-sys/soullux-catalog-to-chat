import { z } from "zod";
import { store } from "@/config/store";
import { products, type Product } from "@/data/products";
export type BagItem = { productId: string; cor: string; tamanho: string; quantidade: number };
export const money = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const price = (value: number | null) =>
  value === null ? "Preço a confirmar" : money(value);
export const customerSchema = z
  .object({
    nome: z.string().trim().min(2, "Informe seu nome (ao menos 2 letras).").max(100),
    entrega: z.enum(["Entrega", "Retirada"]),
    cidade: z.string().trim().max(150),
    bairro: z.string().trim().max(150),
    pagamento: z.string().trim().min(1, "Escolha o pagamento preferido.").max(50),
    observacao: z.string().trim().max(500, "Use até 500 caracteres na observação."),
  })
  .superRefine((v, ctx) => {
    if (v.entrega === "Entrega" && (!v.cidade || !v.bairro))
      ctx.addIssue({
        code: "custom",
        message: "Informe a cidade e o bairro para entrega.",
        path: ["cidade"],
      });
  });
export type Customer = z.infer<typeof customerSchema>;
const variationSchema = z.object({
  cor: z.string().trim().min(1, "Escolha uma cor."),
  tamanho: z.string().trim().min(1, "Escolha um tamanho."),
  quantidade: z.number().int().min(1).max(99),
});
export function validateVariation(product: Product, item: Omit<BagItem, "productId">) {
  const parsed = variationSchema.safeParse(item);
  if (!parsed.success) return parsed.error.issues[0]?.message ?? "Confira as opções.";
  if (product.status === "esgotado") return "Este produto está esgotado.";
  if (!product.cores.includes(item.cor)) return "Escolha uma cor disponível.";
  if (!product.tamanhos.includes(item.tamanho)) return "Escolha um tamanho disponível.";
  return null;
}
export function filterProducts(q = "", categoria = "Todos", cor = "Todas", tamanho = "Todos") {
  const clean = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  return products.filter(
    (p) =>
      clean(p.nome).includes(clean(q)) &&
      (categoria === "Todos" ||
        (categoria === "Últimas peças" ? p.ultimasPecas : p.categoria === categoria)) &&
      (cor === "Todas" || p.cores.includes(cor)) &&
      (tamanho === "Todos" || p.tamanhos.includes(tamanho)),
  );
}
export function bagTotal(items: BagItem[]) {
  return items.reduce(
    (sum, i) => sum + (products.find((p) => p.id === i.productId)?.preco ?? 0) * i.quantidade,
    0,
  );
}
export function validateBag(items: BagItem[]) {
  if (!items.length) throw new Error("Sua sacola está vazia.");
  items.forEach((i) => {
    const p = products.find((p) => p.id === i.productId);
    if (!p) throw new Error("Produto não encontrado.");
    const error = validateVariation(p, i);
    if (error) throw new Error(error);
  });
}
export function individualMessage(p: Product, item: Omit<BagItem, "productId">) {
  const error = validateVariation(p, item);
  if (error) throw new Error(error);
  return `Olá! Vim pelo site da SoulLux e quero pedir:\n${p.nome}\nCor: ${item.cor}\nTamanho: ${item.tamanho}\nQuantidade: ${item.quantidade}\nValor unitário: ${price(p.preco)}\nSubtotal: ${p.preco === null ? "A confirmar" : money(p.preco * item.quantidade)}\nPode confirmar a disponibilidade, o frete e o total final?`;
}
export function orderMessage(items: BagItem[], raw: Customer, code: string) {
  const c = customerSchema.parse(raw);
  validateBag(items);
  if (!/^SL-[A-Z0-9]{4}$/.test(code)) throw new Error("Código de pedido inválido.");
  const lines = items.map((i) => {
    const p = products.find((p) => p.id === i.productId)!;
    return `• ${p.nome} | ${i.cor} | ${i.tamanho}\n  Quantidade: ${i.quantidade} | Subtotal: ${p.preco === null ? "A confirmar" : money(p.preco * i.quantidade)}`;
  });
  const unknown = items.some((i) => products.find((p) => p.id === i.productId)?.preco === null);
  return `Olá, SoulLux! Pedido ${code}\nNome: ${c.nome}\n\n${lines.join("\n")}\n\n${unknown ? "Subtotal conhecido" : "Total dos produtos"}: ${money(bagTotal(items))}${unknown ? "\nTotal dos produtos: a confirmar (há peças sem preço)." : ""}\nRecebimento: ${c.entrega}${c.entrega === "Entrega" ? `\nCidade: ${c.cidade}\nBairro: ${c.bairro}` : ""}\nPagamento preferido: ${c.pagamento}\nObservação: ${c.observacao || "Nenhuma"}\n\nPor favor, confirme o estoque, o frete e o total final. Aguardo a confirmação para concluir o pedido.`;
}
export function whatsappLink(message: string) {
  if (!/^55\d{10,11}$/.test(store.whatsapp)) return null;
  if (!message.trim() || message.length > 12000) throw new Error("Mensagem inválida.");
  return `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`;
}
export function orderCode() {
  return `SL-${crypto.randomUUID().replace(/-/g, "").slice(0, 4).toUpperCase()}`;
}
