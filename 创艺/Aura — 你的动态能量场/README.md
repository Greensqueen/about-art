# 🌫️ Aura — 你的动态能量场

一个全屏交互式网页，你的鼠标移动会扰动一片流动的彩色光雾，配合环境音，实时生成你的专属"情绪能量场"。

<img width="1276" height="731" alt="cf12f72be0b576e1d9261b3aad99c658" src="https://github.com/user-attachments/assets/3fa4cafb-0781-44fc-a3b9-6652d8a2e08e" />
<img width="1279" height="727" alt="a27ee6596bfdc9a7e6d7dc956c06341a" src="https://github.com/user-attachments/assets/19e47e40-d613-406f-ba88-18dc1a803dfc" />


## ✨ 特色

- **视觉先行** — 基于 Simplex 噪声驱动的粒子系统，形成缓慢流动的彩色光雾效果
- **声音加持** — 使用 Web Audio API 生成五声音阶环境音，营造空灵氛围
- **极简交互** — 无需文字，操作本身就是一种冥想体验
- **情绪调色板** — 四种情绪模式（宁静、炽烈、暗涌、新生），平滑过渡
- **一键定格** — 双击或按空格键，将当前画面保存为氛围感壁纸

## 🚀 快速开始


### 本地运行

```bash
# 克隆项目
git clone https://github.com/greensqueen/aura.git
cd aura

# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 🎮 使用说明

| 操作 | 效果 |
|------|------|
| 移动鼠标 | 扰动周围粒子，产生涡旋效果 |
| 双击 / 空格键 | 定格画面并保存为 PNG |
| 底部彩色按钮 | 切换情绪模式 |
| 右上角按钮 | 切换环境音开关 |

## 🎨 情绪模式

- **宁静** 🔵 — 蓝紫色调，缓慢流动，适合冥想放松
- **炽烈** 🔴 — 粉红色调，快速涌动，充满活力激情
- **暗涌** 🟢 — 青蓝色调，深邃流动，神秘莫测
- **新生** 🟡 — 绿青色调，清新流动，充满希望

## 🛠️ 技术栈

| 模块 | 技术 |
|------|------|
| 渲染层 | HTML5 Canvas + TypeScript |
| 噪声算法 | simplex-noise |
| 音频合成 | Web Audio API |
| 构建工具 | Vite |

## 🏗️ 项目结构

```
src/
├── core/
│   └── Engine.ts          # 核心引擎，管理渲染循环
├── particles/
│   ├── Particle.ts        # 粒子类
│   ├── NoiseField.ts      # Simplex 噪声场
│   └── ParticleSystem.ts  # 粒子系统与情绪配置
├── audio/
│   └── AudioEngine.ts     # Web Audio 环境音生成
├── utils/
│   ├── Vector.ts          # 2D 向量工具
│   └── Color.ts           # 颜色转换工具
└── main.ts                # 应用入口
```

## 🌟 实现原理

### 粒子系统

粒子运动由 Simplex 噪声场驱动，产生自然流畅的流体效果。每个粒子根据其生命周期从起始颜色渐变到结束颜色，形成彩虹般的光雾。

### 鼠标交互

当鼠标靠近粒子时，会产生三种效果：
1. **排斥区**：鼠标周围 40px 范围内粒子被推开
2. **涡旋力**：中等距离粒子螺旋绕动
3. **吸引力**：远距离粒子被缓慢吸引

### 音频合成

使用五声音阶（C4、E4、G4、C5、E5）配合轻微微调，加上延迟反馈回路，创造空灵的环境音乐。音量和延迟时间随鼠标位置动态变化。

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**视觉即内容，过程即疗愈，分享即社交**

Made with ❤️ for the "氛围编程" community
