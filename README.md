# EV Charging Web Client (`EV-Web`)

Ứng dụng Frontend Web (phục vụ cả **Admin Portal** và **Driver Web**) cho **Hệ Thống Quản Lý Trạm Sạc Xe Điện** theo kiến trúc **SOA / Microservices**.

## Công nghệ sử dụng
- **React 18 + TypeScript + Vite + React Router**
- **Tailwind CSS v4 + Lucide Icons**
- **Axios** (HTTP Client tích hợp tự động đính kèm `Authorization: Bearer <JWT>`, sinh mã truy vết `X-Correlation-Id`, và chuẩn hóa lỗi RFC 7807 `ProblemDetails`)

## Tiến độ triển khai
- **Phần 1 [Hoàn thành]:** Hạ tầng dự án, `.env`, TypeScript API Contracts (7 Microservices), Axios Interceptors (`JWT`, `X-Correlation-Id`, `401/403/429`) và kiểm tra `/health`.
- **Phần 2 [Hoàn thành]:** Xác thực JWT (`Login`, `Register` chọn vai trò `Driver`/`Admin`, đồng bộ `/api/identity/me`), `AuthContext`, bộ bảo vệ `ProtectedRoute` phân quyền RBAC (`DriverOrAdmin` / `AdminOnly`) và khung giao diện `DashboardLayout` responsive.

## Cấu trúc thư mục hiện tại
```text
src/
├── components/
│   ├── auth/ProtectedRoute.tsx      # Chặn truy cập chưa đăng nhập / sai vai trò (403 RBAC)
│   └── layout/DashboardLayout.tsx   # Sidebar & Topbar tự ẩn/hiện mục Admin theo Role
├── config/env.ts                    # Biến môi trường .env (No Hardcoding)
├── context/AuthContext.tsx          # Quản lý phiên JWT & tự đăng xuất khi 401
├── lib/
│   ├── httpClient.ts                # Axios instance + Interceptors
│   └── storage.ts                   # Lưu trữ JWT Token & UserProfile
├── pages/
│   ├── LoginPage.tsx                # Đăng nhập (/api/identity/login)
│   ├── RegisterPage.tsx             # Đăng ký Driver/Admin (/api/identity/register)
│   ├── DashboardPage.tsx            # Trang tổng quan hồ sơ JWT & /health Gateway
│   └── ComingSoonPage.tsx           # Khung chờ cho Phần 3–6
├── services/
│   ├── authService.ts               # Giao tiếp Identity.API
│   └── gatewayService.ts            # Kiểm tra sức khỏe ApiGateway
└── types/api.ts                     # TypeScript Contracts đồng bộ 7 Backend Microservices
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
