# Hex 棋人机对弈系统

一个基于 MCTS 算法的 Hex 棋 AI 引擎和 Web 对弈平台。

## 项目简介

这是一个完整的 Hex 棋实现，包含两个核心部分：

1. **C++ AI 引擎**：使用蒙特卡洛树搜索（MCTS）算法，通过改良版双参数 UCB 函数动态调整探索-利用权重，结合 BFS 距离剪枝和边界稳定结构检测优化搜索空间，在 10 组对抗测试中取得全胜战绩。

2. **Web 对弈平台**：基于 Node.js + Canvas API 搭建，通过子进程异步调用 C++ AI 引擎，实现 11×11 六边形棋盘自适应渲染，支持棋盘旋转缩放、棋谱导入导出、历史回溯、Pie 规则交换等功能，支持双人对战与人机对战模式。

## 项目结构

```
.
├── app.js                # Express 服务器
├── hexBoard.js           # 前端游戏逻辑和渲染
├── ui.html               # Web 界面
├── package.json          # Node 依赖
├── hexbot/               # AI 引擎（C++ 模块化）
│   ├── common.h          # 公共头文件（常量、类型、全局声明）
│   ├── board.h / .cpp    # 棋盘结构（含并查集）
│   ├── tactics.h / .cpp  # 战术模式识别（桥接检测、边界防守）
│   ├── mcts.h / .cpp     # MCTS 搜索算法
│   ├── io.h / .cpp       # 输入输出与控制台工具
│   ├── main.cpp          # 程序入口
│   └── Makefile          # 编译脚本
└── README.md
```

## 运行方式

### 环境要求
- Node.js
- g++ 编译器
- Windows OS（AI 引擎依赖 Windows API，暂不支持 macOS/Linux）

### 启动步骤

1. 安装依赖
```bash
npm install
```

2. 编译 AI 引擎
```bash
cd hexbot
make
```

或手动编译：
```bash
cd hexbot
g++ -O2 main.cpp mcts.cpp tactics.cpp io.cpp board.cpp -o hexbot.exe
```

3. 启动服务器
```bash
node app.js
```

4. 浏览器访问 `http://localhost:8080`

## 游戏规则

Hex 是双人连接类棋类游戏：
- 红方连接上下边界获胜
- 蓝方连接左右边界获胜
- Pie 规则：第 2 手时后手可选择交换颜色

## License

MIT
