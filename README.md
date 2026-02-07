# 自由行小程序后端API - Render部署版

## 项目说明
- 名称: freestyle-travel-api
- 类型: Node.js Web Service
- 端口: 3000 (自动)

## 部署配置

### Build Command
```
npm install
```

### Start Command
```
node server.js
```

### Environment Variables (可选)
```
NODE_ENV=production
```

## API端点

| 端点 | 说明 |
|------|------|
| GET /api/health | 健康检查 |
| GET /api/locations/countries | 国家列表 |
| GET /api/locations/provinces | 省份列表 |
| GET /api/locations/cities | 城市列表 |
| GET /api/locations/pois | 景点/餐厅/酒店 |
| GET /api/trips | 行程列表 |
| POST /api/trips | 创建行程 |
| POST /api/auth/login | 后台登录 |
| GET /api/statistics | 统计数据 |

## 数据说明
- 使用内存数据库（适合演示和小规模使用）
- 包含8个中国热门旅游目的地演示数据
- 支持中国、日本、泰国、新加坡、韩国等国家数据
- 每个地区包含景点、餐厅、酒店推荐

## 特色功能
✅ 全球地区三级选择（国家-省份-城市）
✅ 智能推荐景点、餐厅、酒店
✅ 景点含建议游玩时间
✅ 餐厅酒店含价格等级
✅ RESTful API设计
✅ CORS跨域支持

## 部署后地址
部署成功后，Render会提供类似：
```
https://freestyle-travel-api.onrender.com
```

把这个地址填入小程序的 `utils/api.js` 中即可。
