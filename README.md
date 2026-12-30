# VIRBA 项目页
[Project Website](https://liuyansongkent-ctrl.github.io/VIRBA/)
解压后直接用浏览器打开 `index.html`。网页可离线运行，无需安装依赖。移动或部署时请保留整个文件夹的目录结构。

- `index.html` 包含页面结构、英文正文和 `data-zh` 属性中的中文翻译。
- `style.css` 控制字体、颜色、布局和移动端适配。
- `script.js` 处理语言切换、播放器、图表、引用复制和波形绘制。实验结果在 `stats` 中，消融数据在 `abl` 中。
- `assets/clean.mp3` 和 `assets/disfluent.mp3` 是演示使用的两段合成语音。
- `assets/VIRBA.pdf` 是论文。页面中的 `data-pdf` 指定跳转页码。本地双击运行时，页尾按钮在新标签页打开论文。通过网页服务器访问时，按钮会下载 PDF。

替换录音时请同步更新页面中的波形 SVG 和脚本中填充词的高亮时间。更换论文时请核对各处页码。
