
export interface Medicine {
  name: string;
  quantity: number;
  category: string;
}

export interface HealthUnit {
  id: string;
  name: string;
  address?: string;
  medicines: Medicine[];
}

export interface RawData {
  uni: string;
  med: string;
  q: number;
  cat?: string;
}
