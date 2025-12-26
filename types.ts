
export enum PrinterStation {
  FRYER = 'Deep Fryer',
  GRILL = 'Grill Station',
  SUSHI = 'Sushi Bar',
  KITCHEN = 'Main Kitchen',
  BAR = 'Beverage Bar'
}

export interface Dish {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  station: PrinterStation;
  isFavorite: boolean;
}

export interface CartItem extends Dish {
  quantity: number;
}

export interface OrderRecord {
  timestamp: number;
  itemCount: number;
}

export interface AppState {
  menu: Dish[];
  cart: CartItem[];
  orderHistory: OrderRecord[];
}
