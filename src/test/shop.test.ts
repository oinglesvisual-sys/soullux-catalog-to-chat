import { describe, expect, it } from "vitest";
import { products } from "@/data/products";
import {
  bagTotal,
  filterProducts,
  validateVariation,
  individualMessage,
  orderMessage,
  customerSchema,
  whatsappLink,
} from "@/lib/shop";
const jade = products.find((p) => p.id === "jade")!;
const serenity = products.find((p) => p.id === "serenity")!;
const desejo = products.find((p) => p.id === "desejo")!;
const item = { productId: "jade", cor: "Branco", tamanho: "P", quantidade: 2 };
const customer = {
  nome: "Joana",
  entrega: "Entrega" as const,
  cidade: "São Paulo",
  bairro: "Centro",
  pagamento: "Pix",
  observacao: "Embalagem a combinar",
};
describe("SoulLux ordering rules", () => {
  it("searches names without accents and filters categories, colors and sizes", () => {
    expect(filterProducts("JADE").map((p) => p.id)).toEqual(["jade"]);
    expect(filterProducts("", "Conjuntos", "Azul", "G").map((p) => p.id)).toEqual(["serenity"]);
    expect(filterProducts("", "Calcinhas", "Branco").map((p) => p.id)).toEqual(["calcinha"]);
    expect(filterProducts("", "Últimas peças")).toEqual([]);
  });
  it("requires a valid color", () =>
    expect(validateVariation(jade, { ...item, cor: "" })).toBe("Escolha uma cor."));
  it("requires a valid size", () =>
    expect(validateVariation(jade, { ...item, tamanho: "" })).toBe("Escolha um tamanho."));
  it("rejects invalid variations", () =>
    expect(validateVariation(jade, { ...item, tamanho: "G" })).toBe(
      "Escolha um tamanho disponível.",
    ));
  it("rejects unavailable stock", () =>
    expect(validateVariation(serenity, { cor: "Azul", tamanho: "G", quantidade: 1 })).toBe(
      "Este produto está esgotado.",
    ));
  it("computes known subtotals from provisional prices", () =>
    expect(bagTotal([item])).toBe(49.98));
  it("does not invent a price for Desejo", () => {
    const text = orderMessage(
      [item, { productId: desejo.id, cor: "Preto", tamanho: "Único 38–42", quantidade: 1 }],
      customer,
      "SL-A123",
    );
    expect(text).toContain("Subtotal conhecido: R$");
    expect(text).toContain("49,98");
    expect(text).toContain("Total dos produtos: a confirmar");
  });
  it("requires name", () =>
    expect(customerSchema.safeParse({ ...customer, nome: "" }).success).toBe(false));
  it("requires city and neighborhood on delivery", () =>
    expect(customerSchema.safeParse({ ...customer, bairro: "" }).success).toBe(false));
  it("permits pickup without city and neighborhood", () =>
    expect(
      customerSchema.safeParse({ ...customer, entrega: "Retirada", cidade: "", bairro: "" })
        .success,
    ).toBe(true));
  it("requires preferred payment", () =>
    expect(customerSchema.safeParse({ ...customer, pagamento: "" }).success).toBe(false));
  it("builds individual purchase details and confirmation request", () => {
    const text = individualMessage(jade, item);
    expect(text).toContain("Conjunto Jade");
    expect(text).toContain("Cor: Branco");
    expect(text).toContain("Tamanho: P");
    expect(text).toContain("Quantidade: 2");
    expect(text).toContain("49,98");
    expect(text).toContain("confirmar a disponibilidade");
  });
  it("builds full bag message and short code", () => {
    const text = orderMessage([item], customer, "SL-A123");
    for (const value of [
      "Pedido SL-A123",
      "Nome: Joana",
      "Branco | P",
      "Quantidade: 2",
      "Total dos produtos",
      "49,98",
      "Cidade: São Paulo",
      "Bairro: Centro",
      "Pagamento preferido: Pix",
      "Embalagem a combinar",
      "confirme o estoque, o frete e o total final",
    ])
      expect(text).toContain(value);
  });
  it("rejects empty bags", () =>
    expect(() => orderMessage([], customer, "SL-A123")).toThrow("Sua sacola está vazia."));
  it("blocks links while WhatsApp number is a placeholder", () =>
    expect(whatsappLink("Olá! test")).toBeNull());
});
