# AWS City Builder: plan

Game mô phỏng cho người chơi vai Solutions Architect, tích hợp vào app học hiện tại (route `/city`).

## Quyết định đã chốt
- Tích hợp vào app Next.js hiện tại, dùng chung theme và hệ thống tiến độ `localStorage`.
- Phạm vi: 5–6 màn + chế độ sandbox.
- Phong cách: isometric kiểu tycoon (camera orthographic, góc cố định có xoay 90°, lưới ô vuông, tòa nhà/khối có chi tiết).

## Vòng chơi
1. Nhận brief khách hàng (yêu cầu, ngân sách, SLA, ràng buộc).
2. Kéo dịch vụ AWS lên đảo, nối dây.
3. Gói tin chạy trên dây, lỗi cấu hình hiện ngay.
4. Chạy mô phỏng tải và sự cố (AZ sập, spike, tấn công).
5. Chấm 6 trụ cột Well-Architected + hóa đơn tháng, 1–3 sao.
6. Mentor giải thích kiến trúc tham chiếu, mở khóa dịch vụ mới.

## Kỹ thuật
- react-three-fiber + drei + three (OrthographicCamera, lưới ô), zustand (undo/redo).
- Rule engine thuần TS: `lib/city/catalog.ts`, `lib/city/engine.ts`, `lib/city/scenarios/*.ts`.
- Route `/city`, `/city/[level]`, `/city/sandbox`; load 3D bằng `next/dynamic` (`ssr:false`).
- Xuất/nhập kiến trúc JSON, xuất ảnh sơ đồ.

## Màn chơi
1. Web tĩnh cho quán cà phê: S3, CloudFront, Route 53.
2. Web + database: VPC, ALB, EC2, RDS, Security Group.
3. Chịu tải và sự cố: Auto Scaling, Multi-AZ, SQS, ElastiCache.
4. Serverless và Go: Lambda, API Gateway, DynamoDB.
5. AI agent: Bedrock, Step Functions, ECS/Fargate.
6. Boss tổng hợp: thêm CloudWatch, IAM, WAF; đánh đổi chi phí và độ tin cậy.
+ Sandbox: ngân sách tự do, tự dựng, vẫn chấm điểm. Có thêm thử thách "gỡ lỗi" kiến trúc hỏng.

## Mốc triển khai
- M1 Bộ khung: route, canvas isometric, lưới, kéo thả, nối dây.
- M2 Rule engine: catalog ~15 dịch vụ, kiểm tra kết nối, chi phí, chấm 6 trụ cột.
- M3 Mô phỏng: gói tin, tăng tải, sự cố, hiệu ứng.
- M4 Nội dung: 6 màn, brief, mentor, lưu tiến độ, liên kết sang tuần học/câu phỏng vấn.
- M5 Hoàn thiện: sandbox, gỡ lỗi, mobile, hiệu năng, test.

## Rủi ro
- Mô phỏng chỉ mang tính dạy học, có chú thích về chi phí không phải giá thật.
- Hiệu năng mobile: low-poly, instancing, giới hạn số node.
- Phạm vi lớn: làm tuần tự theo mốc, mỗi mốc chạy được độc lập.
