---
title: Microsoft Office 如何啟用並正常播放 Flash 控制項
---

::: tip 提示
本文同步發布於 CSDN，作者皆為 AlanCRL。
:::

新安裝的 Office 預設不支援啟用 Flash 元件，Flash 元件會無法播放或出現黑畫面。

本文將帶你解決這個問題，相關資料都在下方連結中。先說明一下：本教學對應的版本是 mso16，也就是 Office 2016 及更新版本，以及 365 等。

### 步驟一
你需要在電腦上安裝 Adobe Flash Player，注意不是 **Flash 中心**（如果已經安裝，請先解除安裝）。如果你已經安裝了 Flash Player，或正確安裝了其他版本的 Flash Player（例如 Clean Flash Player 等），可以直接進入步驟二。

前往官方網站下載 Flash，你需要安裝 ActiveX 和 PPAPI 兩個版本。

---

開啟網址：[點選這裡](https://www.flash.cn/download-wins)
注意：**請先看完下方圖例，再下載！**

![Flash 官方下載頁面](/dist-tutorial/ppt-flash/1.png)
（沒想到連官方網站都這麼流氓！）

**往下捲動後**，下載前兩個並安裝。
![下載前兩個安裝程式](/dist-tutorial/ppt-flash/2.png)
安裝完成後，請關閉 Office（如果有開啟的話）。

### 步驟二
匯入特製的 REG 登錄檔。
先下載壓縮檔：[123 雲端硬碟（已設定免登入、不限速）](https://www.123912.com/s/duk9-wkQAd)

開啟壓縮檔，依序**將三個檔案都**合併到登錄檔中。

![依序合併三個登錄檔](/dist-tutorial/ppt-flash/3.png)
### 大功告成
重新啟動 Office，你應該會看到下面的提示：
![Office 中的 Flash 內容提示](/dist-tutorial/ppt-flash/4.png)
勾選「我可以識別此內容。允許播放。」（截圖中為「我可以识别此内容。运行播放」），然後點選「繼續」。

![Flash 在 Office 中正常播放](/dist-tutorial/ppt-flash/5.png)
太好了，Flash 動起來了！

---

接下來就可以正常使用了！

### 附錄
如果你對 REG 檔的內容不放心，這裡提供預覽。

![REG 檔內容預覽一](/dist-tutorial/ppt-flash/6.png)
![REG 檔內容預覽二](/dist-tutorial/ppt-flash/7.png)
![REG 檔內容預覽三](/dist-tutorial/ppt-flash/8.png)
希望對你有幫助～
