# Backend API Structure for NestJS

This folder contains the recommended structure for implementing the backend API using NestJS.

## Recommended Project Structure

```
backend-api/
├── src/
│   ├── main.ts                 # Entry point
│   ├── app.module.ts           # Root module
│   │
│   ├── config/                 # Configuration
│   │   ├── database.config.ts
│   │   ├── jwt.config.ts
│   │   └── app.config.ts
│   │
│   ├── common/                 # Shared utilities
│   │   ├── decorators/
│   │   ├── filters/
│   │   ├── guards/
│   │   ├── interceptors/
│   │   └── pipes/
│   │
│   ├── modules/
│   │   ├── auth/               # Authentication module
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── strategies/
│   │   │   │   ├── jwt.strategy.ts
│   │   │   │   └── local.strategy.ts
│   │   │   └── dto/
│   │   │       ├── login.dto.ts
│   │   │       └── refresh-token.dto.ts
│   │   │
│   │   ├── users/              # Users module
│   │   │   ├── users.module.ts
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   ├── entities/
│   │   │   │   └── user.entity.ts
│   │   │   └── dto/
│   │   │
│   │   ├── floor-plan/         # Floor plan & tables module
│   │   │   ├── floor-plan.module.ts
│   │   │   ├── zones.controller.ts
│   │   │   ├── tables.controller.ts
│   │   │   ├── floor-plan.service.ts
│   │   │   └── entities/
│   │   │       ├── zone.entity.ts
│   │   │       └── table.entity.ts
│   │   │
│   │   ├── menu/               # Menu module
│   │   │   ├── menu.module.ts
│   │   │   ├── categories.controller.ts
│   │   │   ├── menu-items.controller.ts
│   │   │   ├── menu.service.ts
│   │   │   └── entities/
│   │   │       ├── category.entity.ts
│   │   │       ├── menu-item.entity.ts
│   │   │       └── menu-option.entity.ts
│   │   │
│   │   ├── orders/             # Orders module
│   │   │   ├── orders.module.ts
│   │   │   ├── orders.controller.ts
│   │   │   ├── orders.service.ts
│   │   │   ├── orders.gateway.ts  # WebSocket for real-time updates
│   │   │   └── entities/
│   │   │       ├── order.entity.ts
│   │   │       ├── order-item.entity.ts
│   │   │       └── table-session.entity.ts
│   │   │
│   │   ├── payments/           # Payments module
│   │   │   ├── payments.module.ts
│   │   │   ├── payments.controller.ts
│   │   │   ├── payments.service.ts
│   │   │   └── entities/
│   │   │       └── payment.entity.ts
│   │   │
│   │   ├── members/            # Members/Loyalty module
│   │   │   ├── members.module.ts
│   │   │   ├── members.controller.ts
│   │   │   ├── members.service.ts
│   │   │   └── entities/
│   │   │       └── member.entity.ts
│   │   │
│   │   ├── promotions/         # Promotions module
│   │   │   ├── promotions.module.ts
│   │   │   ├── promotions.controller.ts
│   │   │   ├── promotions.service.ts
│   │   │   └── entities/
│   │   │       └── promotion.entity.ts
│   │   │
│   │   └── reports/            # Reports module
│   │       ├── reports.module.ts
│   │       ├── reports.controller.ts
│   │       └── reports.service.ts
│   │
│   └── database/
│       ├── migrations/
│       └── seeds/
│
├── test/                       # E2E tests
├── .env.example
├── nest-cli.json
├── package.json
└── tsconfig.json
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with username/password
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout
- `POST /api/auth/verify-pin` - Verify PIN code

### Users
- `GET /api/users` - List all users (admin only)
- `POST /api/users` - Create user (admin only)
- `GET /api/users/:id` - Get user details
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (admin only)

### Floor Plan
- `GET /api/zones` - List all zones
- `POST /api/zones` - Create zone
- `PATCH /api/zones/:id` - Update zone
- `GET /api/tables` - List all tables
- `GET /api/tables/by-zone/:zoneId` - Get tables by zone
- `POST /api/tables` - Create table
- `PATCH /api/tables/:id` - Update table
- `PATCH /api/tables/:id/status` - Update table status

### Menu
- `GET /api/categories` - List categories
- `POST /api/categories` - Create category
- `PATCH /api/categories/:id` - Update category
- `GET /api/menu-items` - List menu items
- `GET /api/menu-items/by-category/:categoryId` - Get items by category
- `POST /api/menu-items` - Create menu item
- `PATCH /api/menu-items/:id` - Update menu item
- `DELETE /api/menu-items/:id` - Delete menu item

### Orders
- `POST /api/sessions` - Start table session
- `PATCH /api/sessions/:id` - Update session
- `POST /api/sessions/:id/close` - Close session
- `GET /api/orders` - List orders
- `GET /api/orders/:id` - Get order details
- `POST /api/orders` - Create order
- `PATCH /api/orders/:id` - Update order
- `POST /api/orders/:id/confirm` - Confirm order
- `POST /api/orders/:id/items` - Add items to order
- `PATCH /api/orders/:id/items/:itemId` - Update order item
- `DELETE /api/orders/:id/items/:itemId` - Remove order item

### Payments
- `POST /api/payments` - Process payment
- `GET /api/payments/:id` - Get payment details
- `POST /api/payments/:id/refund` - Process refund

### Members
- `GET /api/members` - List members
- `GET /api/members/:id` - Get member details
- `GET /api/members/by-number/:number` - Lookup by member number
- `POST /api/members` - Create member
- `PATCH /api/members/:id` - Update member
- `POST /api/members/:id/add-points` - Add points
- `POST /api/members/:id/use-points` - Use points

### Promotions
- `GET /api/promotions` - List promotions
- `GET /api/promotions/active` - Get active promotions
- `POST /api/promotions` - Create promotion
- `PATCH /api/promotions/:id` - Update promotion

### Reports
- `GET /api/reports/daily-sales` - Daily sales report
- `GET /api/reports/menu-items` - Menu items report
- `GET /api/reports/staff-performance` - Staff performance report

## Getting Started with NestJS

```bash
# Install NestJS CLI
npm install -g @nestjs/cli

# Create new project
nest new backend-api

# Install dependencies
cd backend-api
npm install @nestjs/typeorm typeorm pg
npm install @nestjs/jwt @nestjs/passport passport passport-jwt passport-local
npm install @nestjs/websockets @nestjs/platform-socket.io
npm install class-validator class-transformer
npm install bcrypt uuid

# Generate modules
nest g module modules/auth
nest g module modules/users
nest g module modules/floor-plan
nest g module modules/menu
nest g module modules/orders
nest g module modules/payments
nest g module modules/members
nest g module modules/promotions
nest g module modules/reports
```

## Database Schema

The database schema should match the types defined in `shared/types/index.ts`.
Use TypeORM entities to define the schema and run migrations.

## WebSocket Events

For real-time updates (order status, table status), implement WebSocket:

- `order:created` - New order created
- `order:updated` - Order updated
- `order:item-status-changed` - Order item status changed
- `table:status-changed` - Table status changed
- `kitchen:new-order` - New order for kitchen display

## Environment Variables

```env
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=pos_restaurant
DATABASE_USER=postgres
DATABASE_PASSWORD=password

# JWT
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# App
PORT=3001
NODE_ENV=development
```
