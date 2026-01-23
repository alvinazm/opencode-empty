#!/bin/bash

echo "🚀 启动 MP3语音转文字工具"
echo "================================"

# 获取脚本所在目录
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# 检查Python版本
if ! command -v python3 &> /dev/null; then
    echo "❌ 错误: 未找到 python3，请先安装 Python 3.8+"
    exit 1
fi

# 检查Node版本
if ! command -v npm &> /dev/null; then
    echo "❌ 错误: 未找到 npm，请先安装 Node.js"
    exit 1
fi

# 停止已有服务
echo "🛑 停止已有服务..."
pkill -f "python3.*server/app.py" 2>/dev/null
pkill -f "vite" 2>/dev/null
sleep 1

# 启动后端
echo ""
echo "📦 启动后端服务..."
cd "$SCRIPT_DIR/server"

if [ ! -d "venv" ]; then
    echo "   创建 Python 虚拟环境..."
    python3 -m venv venv
fi

source venv/bin/activate

if [ ! -f "venv/installed.txt" ]; then
    echo "   安装 Python 依赖..."
    pip install -q -r requirements.txt
    touch venv/installed.txt
fi

echo "   启动 Flask 服务 (http://localhost:5001)..."
SERVER_PORT=5001 python3 app.py > /tmp/backend.log 2>&1 &
SERVER_PID=$!
echo "   后端 PID: $SERVER_PID"

cd "$SCRIPT_DIR"

# 安装前端依赖（如果需要）
if [ ! -d "node_modules" ]; then
    echo ""
    echo "📦 安装前端依赖..."
    npm install
fi

# 启动前端
echo ""
echo "🎨 启动前端开发服务器..."
npm run dev > /tmp/frontend.log 2>&1 &
CLIENT_PID=$!
echo "   前端 PID: $CLIENT_PID"

sleep 2

echo ""
echo "✅ 服务启动成功！"
echo ""
echo "🌐 前端: http://localhost:3000"
echo "🔧 后端: http://localhost:5001"
echo ""
echo "📝 日志查看:"
echo "   后端: tail -f /tmp/backend.log"
echo "   前端: tail -f /tmp/frontend.log"
echo ""
echo "🛑 按 Ctrl+C 停止所有服务"

# 等待用户中断
trap "kill $SERVER_PID $CLIENT_PID 2>/dev/null; exit" SIGINT SIGTERM
wait
