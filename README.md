This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


## 技术选型

### 基础框架
- **Next.js 15+ (App Router)**
  - 利用 React 最新特性
  - 支持静态导出 (SSG) 以兼容 Tauri

### 样式方案
- **Tailwind CSS**
  - 实用优先的 CSS 框架
  - 快速构建现代化 UI
- **shadcn**
  - 按需引入
  - 高度可定制化

### 本地数据库
- **Dexie.js (IndexedDB)**
  - 离线优先设计
  - 支持复杂查询（如日期范围搜索）
  - 目标无缝迁移至桌面/移动端 WebView

## 开发注意事项

1. **静态导出配置**
   - 项目需要支持静态导出以兼容 Tauri，确保使用 `next export` 或 `output: 'export'` 配置
   - 避免使用服务端特性（如 API Routes、Server Components 的数据获取等）

2. **IndexedDB 使用规范**
   - 使用 Dexie.js 进行数据库操作，保持 API 一致性
   - 所有数据操作应支持离线场景
   - 复杂查询（如日期范围）应通过 Dexie 的查询 API 实现

3. **跨平台兼容性**
   - 代码应同时兼容 Web 浏览器和 Tauri 桌面应用
   - 避免使用仅浏览器环境的 API，或做好兼容处理
   - 考虑未来迁移至移动端 WebView 的场景

4. **样式开发**
   - 使用 Tailwind CSS 工具类进行样式开发
   - 保持响应式设计，适配不同屏幕尺寸
   - 遵循 Tailwind 最佳实践，避免过度自定义
