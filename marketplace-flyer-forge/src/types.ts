export interface FlyerConfig {
  productName: string;
  price: string;
  description: string;
  count: number;
  style?: string;
}

export interface GeneratedFlyer {
  id: string;
  imageUrl: string;
  prompt: string;
  timestamp: number;
}
