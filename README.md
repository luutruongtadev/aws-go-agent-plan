# AWS + Go + AI agent · 4 tuần (retro pink)

Web app học theo **Kế hoạch 1 tháng: AWS + Go + AI agent, vừa học vừa làm, sẵn sàng phỏng vấn** (14/12/2026 → 10/01/2027).

## Tính năng
- **Home**: tổng tiến độ, thẻ "hôm nay" tự nhận ngày theo lịch, 4 thẻ tuần, nguyên tắc và phạm vi.
- **Tuần 1–4**: lịch học từng ngày (tick xong, highlight hôm nay, ngày nhẹ), checklist tự kiểm tra (khóa/mở tuần sau), góc phỏng vấn với đồng hồ 2 phút và ghi chú dàn ý.
- **Phỏng vấn**: bốc câu hỏi ngẫu nhiên, lọc theo tuần / câu chưa luyện.
- **Demo**: 6 kịch bản demo kèm ghi chú công cụ chứng minh.
- **Chi phí**: checklist dọn dẹp, xuất/nhập/reset tiến độ (JSON).

Tiến độ lưu trong `localStorage`, không cần backend. Nội dung kế hoạch nằm ở `lib/plan.ts`.

## Chạy
```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```
Next.js 16 (App Router) + React 19 + TypeScript, font VT323 / Space Mono (có subset tiếng Việt).
