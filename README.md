# POS Restaurant System

ระบบ Point of Sale สำหรับร้านอาหาร พัฒนาด้วย Next.js พร้อมรองรับ NestJS Backend และ Electron Desktop App

## Features

### 1. Authentication System
- ระบบ Login สำหรับพนักงาน
- แยก Role: Cashier, Waiter, Chef, Manager, IT Admin
- ยืนยันตัวตนด้วย PIN 4 หลักก่อนเปิดโต๊ะ

### 2. Floor Plan Management
- แสดงผังโต๊ะแบ่งตาม Zone (ชั้น 1, ชั้น 2, บาร์, กลางแจ้ง, VIP)
- แสดงสถานะโต๊ะ: ว่าง, มีลูกค้า, จองแล้ว, รอชำระเงิน, ทำความสะอาด
- แสดงเวลาที่โต๊ะถูกใช้งาน

### 3. Table Session
- กรอกรายละเอียดลูกค้า: จำนวน, เพศ, สัญชาติ
- เลือกประเภทออเดอร์: Dine In, Take Away, Delivery

### 4. Menu Ordering
- **Set Menu**: เมนูชุดที่รวมหลายรายการ
- **Single Dish**: อาหารจานเดียว เช่น ข้าวผัดกะเพรา
- **Weighted Items**: สินค้าชั่งน้ำหนัก เช่น อาหารทะเล (ราคาต่อ kg)
- **Custom Price**: สินค้าราคาตลาด กรอกราคาเอง
- **Items with Options**: เลือก Option เช่น ความสุก, ซอส, ขนาด

### 5. Order Features
- เพิ่ม/ลด จำนวน
- ข้อความพิเศษ (Special Instructions)
- แสดงโปรโมชันและส่วนลด
- แสดงคะแนนสะสมที่จะได้รับ

### 6. Payment System
- รับชำระเงินหลายวิธี: เงินสด, QR Code, โอนเงิน, บัตรเครดิต
- ระบบสมาชิกและคะแนนสะสม
- ใช้คะแนนแลกส่วนลด

### 7. Receipt
- แสดงตัวอย่างใบเสร็จบนหน้าจอ
- รองรับการพิมพ์ใบเสร็จ

## Project Structure

```
pos-restaurant-system/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/            # Auth pages (login)
│   │   └── (main)/            # Main app pages
│   │       ├── floor-plan/    # Floor plan page
│   │       ├── table/[id]/    # Table details page
│   │       ├── menu/[tableId]/ # Menu ordering page
│   │       └── payment/[tableId]/ # Payment page
│   │
│   ├── components/             # React components
│   │   ├── ui/                # Reusable UI components
│   │   ├── auth/              # Authentication components
│   │   ├── floor-plan/        # Floor plan components
│   │   ├── menu/              # Menu components
│   │   ├── order/             # Order components
│   │   └── payment/           # Payment components
│   │
│   ├── stores/                 # Zustand stores
│   │   ├── auth-store.ts
│   │   ├── floor-plan-store.ts
│   │   ├── menu-store.ts
│   │   ├── order-store.ts
│   │   └── payment-store.ts
│   │
│   ├── lib/                    # Utilities
│   │   ├── api.ts             # API client
│   │   └── utils.ts           # Helper functions
│   │
│   └── types/                  # TypeScript types
│
├── shared/                     # Shared types (Frontend + Backend)
│   └── types/
│       └── index.ts
│
├── electron/                   # Electron desktop app
│   ├── main.ts
│   └── preload.ts
│
└── backend-api/               # NestJS backend structure guide
    └── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>

# Navigate to project directory
cd pos-restaurant-system

# Install dependencies
npm install

# Start development server
npm run dev
```

### Available Scripts

```bash
# Development
npm run dev          # Start Next.js dev server
npm run lint         # Run ESLint
npm run typecheck    # Run TypeScript type checking

# Production
npm run build        # Build for production
npm run start        # Start production server

# Electron (Desktop App)
npm run electron:dev   # Run Electron in development
npm run electron:build # Build Electron app
```

## Development Login

For development, use these credentials:
- **Cashier**: username `cashier1`, PIN `1234`
- **Waiter**: username `waiter1`, PIN `2345`
- **Chef**: username `chef1`, PIN `3456`
- **Manager**: username `manager`, PIN `4567`
- **IT Admin**: username `itadmin`, PIN `5678`

Or use the Quick Login buttons on the login page.

## Backend Integration

The frontend is prepared to connect to a NestJS backend. See `backend-api/README.md` for:
- Recommended API structure
- API endpoints
- Database schema
- WebSocket events for real-time updates

### API Configuration

Set the API URL in environment variables:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## Electron Desktop App

The project includes Electron configuration for running as a desktop application:

1. Full-screen kiosk mode in production
2. IPC communication for hardware integration (printers, cash drawer)
3. Offline capability (when connected to local backend)

## Technology Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **API Client**: Axios, TanStack Query
- **Icons**: Lucide React
- **Desktop**: Electron
- **Backend (recommended)**: NestJS, TypeORM, PostgreSQL

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.
# pos-restaurant-system
