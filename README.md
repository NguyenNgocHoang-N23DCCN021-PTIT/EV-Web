# EV Charging Web Client (`EV-Web`)

Ứng dụng Frontend Web (phục vụ cả **Admin Portal** và **Driver Web**) cho **Hệ Thống Quản Lý Trạm Sạc Xe Điện** theo kiến trúc **SOA / Microservices**.

## Công nghệ sử dụng
- **React 18 + TypeScript + Vite**
- **Tailwind CSS v4**
- **Axios** (HTTP Client tích hợp tự động đính kèm `Authorization: Bearer <JWT>`, sinh mã truy vết `X-Correlation-Id`, và chuẩn hóa lỗi RFC 7807 `ProblemDetails`)

## Cấu trúc thư mục (Phần 1 — Core Infrastructure)
```text
src/
├── config/
│   └── env.ts               # Đọc biến môi trường từ .env (No Hardcoding)
├── lib/
│   ├── httpClient.ts        # Axios instance + Interceptors JWT / CorrelationId / RBAC Errors
│   └── storage.ts           # Quản lý lưu trữ JWT Token & thông tin người dùng
├── services/
│   └── gatewayService.ts    # Kiểm tra kết nối sống tới Backend API Gateway (/health)
├── types/
│   └── api.ts               # TypeScript Contracts đồng bộ 1-1 với 7 Backend Microservices
├── App.tsx                  # Màn hình kiểm tra kết nối Gateway & tiến độ 6 phần
└── main.tsx
```

## Hướng dẫn cài đặt & chạy cục bộ

1. Sao chép tệp biến môi trường mẫu:
   ```powershell
   Copy-Item .env.example .env
   ```
   *(Mặc định `VITE_API_GATEWAY_URL=http://localhost:5090` khớp cổng `ApiGateway` của Backend Aspire).*

2. Cài đặt thư viện và khởi chạy:
   ```powershell
   npm install
   npm run dev
   ```
   Mở trình duyệt tại `http://localhost:5173`.

3. Kiểm tra kiểu TypeScript và build production:
   ```powershell
   npm run typecheck
   npm run build
   ```
