import type { CartItem } from "@/types";

const KEY = "cart_items";

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  // dispara evento para o header atualizar o contador
  window.dispatchEvent(new Event("cart-updated"));
}

export function addToCart(item: CartItem) {
  const cart = getCart();
  // Se já existe o mesmo produto+cor+dimensões, soma a quantidade
  const idx = cart.findIndex(
    (i) =>
      i.productId === item.productId &&
      i.colorId === item.colorId &&
      i.sizeXcm === item.sizeXcm &&
      i.sizeYcm === item.sizeYcm &&
      i.sizeZcm === item.sizeZcm
  );
  if (idx >= 0) {
    cart[idx].quantity += item.quantity;
  } else {
    cart.push(item);
  }
  saveCart(cart);
}

export function removeFromCart(index: number) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
}

export function updateQuantity(index: number, qty: number) {
  const cart = getCart();
  if (cart[index]) {
    cart[index].quantity = Math.max(1, qty);
    saveCart(cart);
  }
}

export function clearCart() {
  saveCart([]);
}

export function cartCount(): number {
  return getCart().reduce((s, i) => s + i.quantity, 0);
}