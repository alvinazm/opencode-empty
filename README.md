<div align="center">

# MP3语音转文字工具

一个轻量级的在线语音转文字工具，支持MP3音频转写。

</div>

## 技术栈

- **前端**: React + TypeScript + Vite
- **后端**: Python Flask + 阿里云 DashScope 语音识别 API

## 快速开始

### 方式一：一键启动（推荐）

```bash
cd dev
./start.sh
```

启动后访问：
- 前端: http://localhost:3000
- 后端: http://localhost:5001

### 方式二：手动启动

#### 1. 配置阿里云密钥

编辑 `dev/.env` 文件，填入你的阿里云配置：

```bash
cd dev
cp .env.example .env  # 如果有示例文件
# 编辑 .env，填入 DASHSCOPE_API_KEY
```

#### 2. 启动后端服务

```bash
cd dev/server

# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt

# 启动服务
SERVER_PORT=5001 python app.py
```

后端服务运行在 `http://localhost:5001`

#### 3. 启动前端开发服务器

新开一个终端：

```bash
cd dev

# 安装前端依赖
npm install

# 启动开发服务器
npm run dev
```

前端应用运行在 `http://localhost:3000`

## 使用说明

1. 打开浏览器访问 `http://localhost:3000`
2. 拖拽或点击上传 MP3 音频文件
3. 等待语音转写完成
4. 查看并复制转写结果

## API 接口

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
├── App.tsx                  # React 主应用组件
├── index.tsx                # 应用入口
├── transcriptionService.ts    # API 调用服务
├── types.ts                 # 类型定义
├── index.html               # HTML 模板
├── vite.config.ts           # Vite 配置
├── package.json             # 前端依赖
├── tsconfig.json            # TypeScript 配置
├── .env                     # 环境变量（勿提交）
├── start.sh                 # 一键启动脚本
└── server/                  # 后端服务
    ├── app.py               # Flask 应用入口
    └── requirements.txt     # Python 依赖
```

## 生产部署

### 后端部署

```bash
cd dev/server
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5001 app:app
```

### 前端构建

```bash
cd dev
npm run build
```

构建产物在 `dist` 目录，可部署到静态托管服务。

## 许可证

MIT
