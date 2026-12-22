import type { Cart, Product, User } from '../types';

const API_URL = 'http://localhost:3000/api';

const authFetchOptions: RequestInit = {
  credentials: 'include',
  headers: {
    'Content-Type': 'application/json',
  },
};

export async function getProducts(
  category?: string,
  signal?: AbortSignal,
): Promise<{ products: Product[] }> {
  const url = new URL(`${API_URL}/products`);
  if (category) {
    url.searchParams.set('category', category);
  }
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Failed to fetch products');
  return response.json();
}

export async function getProduct(
  id: string,
  signal?: AbortSignal,
): Promise<{ product: Product }> {
  const response = await fetch(`${API_URL}/products/${encodeURIComponent(id)}`, { signal });
  if (!response.ok) throw new Error('Failed to fetch product');
  return response.json();
}

export async function getCart(signal?: AbortSignal): Promise<{ cart: Cart }> {
  const response = await fetch(`${API_URL}/cart`, { ...authFetchOptions, signal });
  if (!response.ok) throw new Error('Failed to fetch cart');
  return response.json();
}

export async function addToCart(productId: string, quantity: number) {
  const response = await fetch(`${API_URL}/cart/items`, {
    ...authFetchOptions,
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  });
  if (!response.ok) throw new Error('Failed to add to cart');
  return response.json();
}

export async function updateCartItem(productId: string, quantity: number) {
  const response = await fetch(`${API_URL}/cart/items/${encodeURIComponent(productId)}`, {
    ...authFetchOptions,
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
  if (!response.ok) throw new Error('Failed to update cart');
  return response.json();
}

export async function removeFromCart(productId: string) {
  const response = await fetch(`${API_URL}/cart/items/${encodeURIComponent(productId)}`, {
    ...authFetchOptions,
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to remove from cart');
  return response.json();
}

export async function login(email: string, password: string) {
  const response = await fetch(`${API_URL}/users/login`, {
    ...authFetchOptions,
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) throw new Error('Failed to login');
  return response.json();
}

export async function logout() {
  const response = await fetch(`${API_URL}/users/logout`, {
    ...authFetchOptions,
    method: 'POST',
  });
  if (!response.ok) throw new Error('Failed to logout');
  return response.json();
}

export interface ShippingAddress {
  street: string;
  city: string;
  state: string;
  country: string;
  zip: string;
}

export async function checkout(shippingAddress: ShippingAddress) {
  const response = await fetch(`${API_URL}/orders`, {
    ...authFetchOptions,
    method: 'POST',
    body: JSON.stringify({
      shippingAddress: shippingAddress,
      paymentMethod: 'credit_card',
    }),
  });
  if (!response.ok) throw new Error('Failed to create order');
  return response.json();
}

export async function getProfile(signal?: AbortSignal): Promise<{ user: User }> {
  const response = await fetch(`${API_URL}/users/profile`, { ...authFetchOptions, signal });
  if (!response.ok) throw new Error('Failed to fetch user profile');
  return response.json();
}
