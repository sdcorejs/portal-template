import { seedOrders, type PatternOrder } from '../../data/pattern-query';

export interface Delivery extends PatternOrder {
  created: Date;
  scheduled: Date;
  product: string;
  quantity: number;
  city: string;
}

export const stages = [
  { id: 'done', label: 'Đã giao', color: 'success', ink: '#009c83' },
  { id: 'active', label: 'Đang giao', color: 'primary', ink: '#3678ed' },
  { id: 'pending', label: 'Chờ lấy hàng', color: 'warning', ink: '#f6aa39' },
] as const;

export function seedDeliveries(today: Date): Delivery[][] {
  const customers = seedOrders();
  const cities = ['Hà Nội', 'Đà Nẵng', 'TP. Hồ Chí Minh'];
  const products = ['Máy in nhãn', 'Đầu đọc mã vạch', 'Máy in hóa đơn', 'Cân điện tử', 'Giấy in nhiệt'];
  // Cùng một bộ dữ liệu cho các đường dẫn trực tiếp, đủ hai kỳ so sánh liên tiếp.
  const counts = [6, 9, 8, 12, 10, 8, 9, 7, 11, 7, 9, 12, 9, 8, 8, 11, 9, 14, 10, 12, 11, 10, 14, 11, 16, 13, 17, 15];
  let id = 8000;
  return counts.map((count, day) =>
    Array.from({ length: count }, (_, i) => {
      id++;
      const customer = customers[id % customers.length];
      const created = new Date(today.getFullYear(), today.getMonth(), today.getDate() + day - 28, 8 + Math.floor(i / 2), (i % 2) * 30);
      const scheduled = new Date(created);
      scheduled.setDate(created.getDate() + (id % 4) + 1);
      scheduled.setHours(8 + (id % 9), 0);
      const quantity = 1 + (id % 4);
      return {
        ...customer,
        id,
        code: 'DH-' + id,
        created,
        scheduled,
        quantity,
        city: cities[Math.floor((id % customers.length) / 3) % 3],
        status: scheduled < today ? 'done' : id % 3 === 0 ? 'pending' : 'active',
        amount: (450000 + ((id * 37) % 17) * 85000) * quantity,
        product: products[id % products.length],
      };
    })
  );
}

export const total = (rows: Delivery[]) => rows.reduce((sum, row) => sum + row.amount, 0);
export const dateLabel = (date: Date) => date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
export const money = (amount: number) => amount.toLocaleString('vi-VN') + ' ₫';
