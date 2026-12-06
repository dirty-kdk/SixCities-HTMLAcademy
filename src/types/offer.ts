export type Offer = {
  id: string;
  title: string;
  type: 'apartment' | 'room' | 'house' | 'hotel';
  price: number;
  city: {
    name: string;
    location: { latitude: number; longitude: number; zoom: number };
  };
  location: { latitude: number; longitude: number; zoom: number };
  previewImage: string;
  isFavorite: boolean;
  isPremium: boolean;
  rating: number;
  description?: string;
  bedrooms?: number;
  goods?: string[];
  host?: { name: string; avatarUrl: string; isPro: boolean };
  images?: string[];
  maxAdults?: number;
};

export type Review = {
  id: string;
  date: string;
  user: {
    name: string;
    avatarUrl: string;
    isPro: boolean;
  };
  comment: string;
  rating: number;
};

