<div align="center">

# MP3语音转文字工具

一个轻量级的在线语音转文字工具，支持MP3音频转写。

</div>

## 技术栈

- **前端**: React + TypeScript + Vite
- **后端**: Python Flask + 阿里云语音识别API

## 快速开始

### 1. 配置阿里云密钥

编辑 `server/.env` 文件，填入你的阿里云配置：

```bash
cp server/.env.example server/.env
```

```env
ALIYUN_ACCESS_KEY_ID=your_access_key_id
ALIYUN_ACCESS_KEY_SECRET=your_access_key_secret
ALIYUN_REGION_ID=cn-shanghai
ALIYUN_APP_KEY=your_app_key
```

获取阿里云语音识别服务：
1. 开通[智能语音服务](https://ai.aliyun.com/nls)
2. 创建应用获取 AppKey
3. 获取 AccessKey ID 和 Secret

### 2. 启动后端服务

```bash
cd server

# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt

# 启动服务
python app.py
```

后端服务运行在 `http://localhost:5000`

### 3. 启动前端开发服务器

新开一个终端：

```bash
# 安装前端依赖
npm install

# 启动开发服务器
npm run dev
```

前端应用运行在 `http://localhost:5173`

## 使用说明

1. 打开浏览器访问 `http://localhost:5173`
2. 拖拽或点击上传MP3文件（≤100MB）
3. 等待语音转写完成
4. 查看并复制转写结果

## API接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/health` | GET | 服务健康检查 |
| `/api/transcribe` | POST | 语音转文字 |

### 转写接口

**请求**:
```json
{
  "fileBase64": "base64编码的音频文件",
  "mimeType": "audio/mp3"
}
```

**响应**:
```json
{
  "success": true,
  "text": "转写的文字内容"
}
```

## 目录结构

```
dev/
├── src/                    # 前端源码
│   ├── App.tsx            # 主应用组件
│   ├── geminiService.ts   # API调用服务
│   ├── types.ts           # 类型定义
│   └── ...
├── server/                 # 后端服务
│   ├── app.py             # Flask应用入口
│   ├── requirements.txt   # Python依赖
│   └── .env.example       # 环境变量示例
├── index.html
├── package.json
└── vite.config.ts
```

## 生产部署

### 后端部署

```bash
cd server
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

### 前端构建

```bash
npm run build
```

构建产物在 `dist` 目录，可部署到静态托管服务。

## 许可证

MIT
