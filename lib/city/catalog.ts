export type ServiceId =
  | "route53" | "cloudfront" | "s3" | "alb" | "ec2"
  | "rds" | "lambda" | "apigw" | "dynamodb" | "sqs";

export type Service = {
  id: ServiceId;
  name: string;
  short: string;
  icon: string;
  color: string;
  height: number; // visual height of the block
  monthly: number; // rough USD/month, teaching-model only
  blurb: string;
};

export const CATALOG: Service[] = [
  { id: "route53", name: "Route 53", short: "R53", icon: "🧭", color: "#9b7bff", height: 0.5, monthly: 1, blurb: "DNS: đổi tên miền thành địa chỉ." },
  { id: "cloudfront", name: "CloudFront", short: "CDN", icon: "🌐", color: "#4ea8ff", height: 0.9, monthly: 5, blurb: "CDN: cache nội dung gần người dùng." },
  { id: "s3", name: "S3", short: "S3", icon: "🪣", color: "#3fbf7f", height: 0.7, monthly: 3, blurb: "Kho object, rẻ và bền." },
  { id: "alb", name: "ALB", short: "ALB", icon: "⚖️", color: "#ff9f1c", height: 0.6, monthly: 22, blurb: "Cân bằng tải HTTP/HTTPS." },
  { id: "ec2", name: "EC2", short: "EC2", icon: "🖥️", color: "#ff7a3d", height: 1.1, monthly: 30, blurb: "Máy chủ ảo, bạn tự quản lý." },
  { id: "rds", name: "RDS", short: "RDS", icon: "🗄️", color: "#4c6fff", height: 1.0, monthly: 55, blurb: "Database quan hệ được quản lý." },
  { id: "lambda", name: "Lambda", short: "λ", icon: "λ", color: "#ffb800", height: 0.8, monthly: 2, blurb: "Chạy code theo sự kiện, trả theo lượt gọi." },
  { id: "apigw", name: "API Gateway", short: "API", icon: "🚪", color: "#ff4f9a", height: 0.8, monthly: 4, blurb: "Cổng API trước Lambda/backend." },
  { id: "dynamodb", name: "DynamoDB", short: "DDB", icon: "⚡", color: "#1fb5a8", height: 0.9, monthly: 8, blurb: "NoSQL key-value, scale tự động." },
  { id: "sqs", name: "SQS", short: "SQS", icon: "📬", color: "#ff5e5e", height: 0.6, monthly: 1, blurb: "Hàng đợi tách rời các thành phần." },
];

export const BY_ID: Record<ServiceId, Service> = Object.fromEntries(
  CATALOG.map((s) => [s.id, s]),
) as Record<ServiceId, Service>;
