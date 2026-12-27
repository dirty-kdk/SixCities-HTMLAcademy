import { CITIES } from '../const';
import type { Offer, Review } from '../types/offer';

export const user = { email: 'guest@example.com', token: 'test-token' };

export const offer: Offer = {
  id: 'flat', title: 'Sunny flat', type: 'apartment', price: 120,
  city: CITIES[0], location: CITIES[0].location, previewImage: '/flat.jpg',
  isPremium: true, isFavorite: false, rating: 4,
};
export const nearby = { ...offer, id: 'loft', title: 'Quiet loft', isPremium: false };
export const saved = { ...offer, isFavorite: true };
export const addFavorite = { offerId: offer.id, status: 1 } as const;

export const review: Review = {
  id: 'review', date: '2025-03-01T10:00:00Z', rating: 5,
  user: { name: 'Alex', avatarUrl: '/alex.jpg', isPro: false },
  comment: 'A quiet and comfortable apartment close to the city centre.',
};
export const submission = { offerId: offer.id, comment: review.comment, rating: review.rating };
