# kpop

酒红色独立相册，按用户发送顺序收录 7 张照片。照片原文件保持不变，每张独占一页，完整显示，不裁剪。

基于原项目 2D Book 模板，保留原翻页引擎、布局、字体、拖动、滑动、键盘与页角交互。封面与封底为 #722f43。

从此目录运行：

```powershell
python -m http.server 4182 --bind 127.0.0.1
```

打开 http://127.0.0.1:4182/ 。在完整仓库中也可从 ui-collections/library/ 的书架打开。单独部署上传整个 kpop 目录即可，保留 LICENSE 与 vendor/PAGE-FLIP-LICENSE。

assets/photos/01.jpg 至 07.jpg 为用户提供的照片，photos.json 记录顺序及 SHA-256。用户照片不自动适用项目代码的 MIT 许可。

页面内容在 index.html；酒红色设置在 kpop.css；原模板样式在 styles.css；翻页逻辑在 flipbook.js。
