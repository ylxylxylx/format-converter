# Format Converter

> 命名风格 · 颜色代码 · CSS 单位 —— 三合一格式转换，选中即转，原地替换。

## 为什么需要它

写代码时频繁在 camelCase 和 snake_case 之间切换，查颜色 hex 转 rgb 要开浏览器，px 转 rem 要按计算器——这些小事打断心流。Format Converter 把这三件事收进右键菜单，选中、点一下、完事。

## 功能一览

### 命名风格转换

支持五种主流命名约定互转：

| 格式 | 示例 |
|------|------|
| camelCase | `myVariableName` |
| PascalCase | `MyVariableName` |
| snake_case | `my_variable_name` |
| kebab-case | `my-variable-name` |
| SCREAMING_SNAKE_CASE | `MY_VARIABLE_NAME` |

智能拆词：连续大写视为缩写（`parseHTMLDocument` → `parse_html_document`），自动跳过字符串字面量和注释。

### 颜色代码转换

支持格式：

- `#hex`（3/4/6/8 位）
- `rgb()` / `rgba()`
- `hsl()` / `hsla()`
- CSS 命名颜色（`red`、`rebeccapurple` 等 148 种）

转换列表带色块预览，一眼确认目标值。Alpha 通道自动跟随：输入带透明度则输出保留，不带则省略。

### CSS 单位转换

支持单位：`px`、`rem`、`em`、`vw`、`vh`、`vmin`、`vmax`、`pt`

以 px 为中间桥梁换算，基准值通过设置项配置，适配不同项目（移动端 375 设计稿、62.5% 技巧等）。

## 使用方式

**方式一：右键菜单**

选中文本 → 右键 → `Format Converter` 子菜单 → 选择对应功能 → 在弹出列表中选择目标格式。

**方式二：命令面板**

`Ctrl+Shift+P`（macOS: `Cmd+Shift+P`）→ 输入 `Format Converter` → 选择命令。

**无需选中**

光标停在目标上即可触发：

- 命名转换：自动识别光标处的标识符
- 颜色转换：自动匹配光标处的 `#hex`、`rgb(...)`、`hsl(...)` 或颜色名
- 单位转换：自动匹配光标处的 `16px`、`1.5rem` 等数值+单位

**多光标批量转换**

`Ctrl+D` 选中多个相同标识符，或 `Alt+Click` 放置多个光标，一次转换全部生效。

## 配置项

在 `settings.json` 中配置（支持工作区级别覆盖）：

```jsonc
{
  "formatConverter.rootFontSize": 16,     // rem 换算基准
  "formatConverter.parentFontSize": 16,   // em 换算基准
  "formatConverter.viewportWidth": 1920,  // vw 换算基准
  "formatConverter.viewportHeight": 1080  // vh 换算基准
}
```

常见场景配置示例：

```jsonc
// 移动端 375 设计稿
{
  "formatConverter.viewportWidth": 375,
  "formatConverter.viewportHeight": 667
}

// 62.5% 技巧（root = 10px）
{
  "formatConverter.rootFontSize": 10
}
```

## 快捷键

| 功能 | 快捷键 |
|------|--------|
| 命名转换 | `Alt+Shift+N` |
| 颜色转换 | `Alt+Shift+C` |
| CSS 单位转换 | `Alt+Shift+U` |

如需自定义，在 `keybindings.json` 中覆盖：

```jsonc
[
  {
    "key": "ctrl+shift+n",
    "command": "formatConverter.convertNaming"
  }
]
```

## License

MIT
