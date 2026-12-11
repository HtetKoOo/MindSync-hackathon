export type Role = "user" | "shop" | "admin";
export type OrderType = "dine_in" | "takeaway" | "delivery";
export type OrderStatus = "pending" | "accepted" | "preparing" | "ready" | "completed" | "cancelled";
export type PaymentStatus = "unpaid" | "claimed" | "paid";

export type Profile = {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  dorm: string | null;
  role: Role;
};

export type Shop = {
  id: string;
  owner_id: string | null;
  name_th: string;
  name_en: string;
  description: string | null;
  emoji: string;
  color: string;
  location: string | null;
  phone: string | null;
  open_time: string | null;
  close_time: string | null;
  is_open: boolean;
  is_active: boolean;
  delivery_available: boolean;
  delivery_fee: number;
  promptpay_id: string | null;
  open_days: number[];
  image_url: string | null;
};

export type MenuItem = {
  id: string;
  shop_id: string;
  name_th: string;
  name_en: string;
  description: string | null;
  category: string | null;
  emoji: string;
  price: number;
  is_available: boolean;
  image_url: string | null;
};

export type Review = {
  id: string;
  user_id: string;
  reviewer_name: string | null;
  is_anonymous?: boolean;
  rating: number;
  comment: string | null;
  created_at: string;
};

export type OrderItem = {
  id: string;
  name_th: string;
  name_en: string;
  emoji: string | null;
  price: number;
  quantity: number;
};

export type Order = {
  id: string;
  order_no: number;
  user_id: string;
  shop_id: string;
  type: OrderType;
  pickup_time: string | null;
  dorm_address: string | null;
  customer_name: string | null;
  customer_phone: string | null;
  note: string | null;
  status: OrderStatus;
  payment_status: PaymentStatus;
  paid_at: string | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  created_at: string;
  order_items?: OrderItem[];
  shops?: Pick<Shop, "name_en" | "name_th" | "emoji" | "promptpay_id"> | null;
};

export type Rating = { avg_rating: number | null; review_count: number };
