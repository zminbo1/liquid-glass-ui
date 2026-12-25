# App 还原说明

原生 App 不直接使用这里的组件，用同一份参数照着还原。参数文件由 `tokens/tokens.json` 生成：

- iOS：`native/LGTokens.swift`，拖进 Xcode 工程，用 `LG.Palette.accent`、`LG.Radius.l`、`LG.Motion.standard`
- Android：`native/LGTokens.kt`，放进 Compose 工程，用 `LG.light.accent`、`LG.Radius.l`、`LG.Motion.standard()`

也可以直接给 AI：把参数文件和要还原的页面截图一起发过去。

## 玻璃怎么做

| 平台 | 做法 |
|---|---|
| iOS 26 以上 | 系统液态玻璃：SwiftUI 的 `glassEffect`，融合用 `GlassEffectContainer` |
| iOS 15 到 18 | `Material`（`.ultraThinMaterial`），加 0.75pt 白色描边和投影 |
| Android 13 以上 | `RenderEffect` 加 `RuntimeShader`，移植 `lib/glass.js` 里 `FS_GLASS` 的公式 |
| Android 12 | `RenderEffect.createBlurEffect` 模糊，加半透明着色和描边 |
| 更早 | 实色 `win`，不做模糊 |

轻量玻璃的数值在 `tokens.json` 的 `material`：模糊半径、饱和度、着色浓度、边缘亮度。

## 尺寸对照

网页的 1px 等于 iOS 的 1pt、Android 的 1dp、小程序的 2rpx。字号用 sp。

## 动画对照

| | iOS | Android Compose |
|---|---|---|
| 弹簧 | 刚度、阻尼直接填 | 刚度直接填，阻尼比 = 阻尼 ÷ (2 × √刚度)，文件里已算好 |
| 依次进场 | 每项延迟 0.055 秒，最多 14 项 | 相同 |
| 按下 | 缩放到 1.07，弹簧 `bouncy` | 相同 |

页面切换用系统自带的推入和返回，不要自己写。

## 验收

- 与网页版同一页面并排看：间距误差不超过 1pt，颜色一致
- 深色模式、动态字体、减少动态效果都要看
- 正文对比度不低于 4.5
