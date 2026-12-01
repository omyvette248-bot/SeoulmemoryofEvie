# food

墨绿色相册，按发送顺序收录 11 张用户照片，每张独占一页，完整显示，不裁剪。保留原项目 2D Book 布局、字体和翻页交互；封面与封底颜色 #183f35。

在解压后的书架目录运行 python -m http.server 4182 --bind 127.0.0.1，然后打开 http://127.0.0.1:4182/food/ 。书架首页可切换 food 和 kpop。

页面内容位于 index.html，封面颜色位于 food.css。assets/photos/01.jpg 至 11.jpg 保持原文件，photos.json 记录顺序与校验值。照片不自动适用项目代码的 MIT 许可。部署时上传整个书架目录，保留 LICENSE 和 vendor 下的许可证。
