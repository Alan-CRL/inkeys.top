---
title: 程式無法識別 Office/WPS 的 COM 介面：失效與無法識別的解決方法
---

::: tip 提示
本文同步發布於 CSDN，作者皆為 AlanCRL。
:::

::: note 新功能
Inkeys 20260102a 推出了 PPT簡報小幫手 3，**即使 COM 已損壞也能正常連動**，並相容 Microsoft PowerPoint 2007 與 Kingsoft WPS 2013 以上版本，歡迎 **[下載體驗](/zh-tw/download)**。[PPT簡報小幫手 3 詳細介紹](/zh-tw/version/introduction/pptcom3)。
:::

## 前言
使用依賴 Office COM 的 C#/VB 等程式（例如 Inkeys）時，COM 很可能因為多個軟體互相衝突，導致登錄檔出錯，最後再也識別不到 COM 介面。本文將帶你解決這個問題。

根本原因當然是登錄檔出錯，但直接修改登錄檔太複雜。本文介紹的是適合大多數人的做法。

**請先試著以系統管理員權限執行程式，看看能不能偵測到 COM。** 如果確認任何權限都不行，再繼續往下看。如果發現系統管理員權限可以，而且 Office 無法以一般使用者權限執行，可以參考[這篇文章](ppt-admin)。

## 適用情況
- Microsoft Office 或 WPS，或兩者的 Office COM（Word/PowerPoint/Excel 等）介面無法使用。
> 無論你是只安裝了 WPS 而 COM 無法使用，還是兩者都裝了、其中一方的 COM 無法使用，本文都能用通用的方法解決。

> 適用於 Microsoft Office 的任何版本，例如 365、2024、2021、2019、2016 等。
## 準備軟體
- [Office Tools Plus](https://otp.landian.vip)
> 我們主要用它修復登錄檔與本機檔案的錯誤。即使你只安裝了 WPS 而 COM 介面出錯，也同樣適用。

## 開始教學
### 一、解除安裝所有需要**註冊** COM 的軟體
#### Microsoft PowerPoint（如果有安裝）
無論是市集版，還是隨選即用（Click-to-Run）/MSI 安裝版，都可以在「設定」或「控制台」中解除安裝。
![選擇 Office 並解除安裝](/dist-tutorial/ppt-com/1.png)
如果一般方式無法解除安裝，請使用 Office Tools Plus 工具箱中的強力解除安裝。
![Office Tools Plus 的強力解除安裝](/dist-tutorial/ppt-com/2.png)
#### WPS（如果有安裝）
同樣可以在「設定」或「控制台」中解除安裝。
請注意，下方選項需要選擇「不再使用」，並清除資料。
![WPS 解除安裝時選擇「不再使用」並清除資料](/dist-tutorial/ppt-com/3.png)
#### 暢言智慧課堂（如果有安裝）
這個軟體在安裝時會修改 COM 登錄檔，阻止其他軟體讀取 COM，所以也一併解除安裝。

### 二、重新啟動電腦
全部解除安裝完成後，重新啟動電腦以清除殘留的檔案。

### 三、修復登錄檔與 COM 環境
#### 開啟 Office Tools Plus
![Office Tools Plus 主畫面](/dist-tutorial/ppt-com/4.png)
#### 前往「工具箱」，點選 Office 工具中的「移除 Office」
![在工具箱中移除 Office](/dist-tutorial/ppt-com/5.png)
完成後就可以進行下一步。
### 四、重新安裝你需要的 Office 軟體
**非常重要！** 如果你需要同時安裝 Microsoft Office 和 WPS，請務必**先**安裝 Microsoft Office，**再**安裝 WPS（不能調換順序，也不能同時安裝）。安裝 WPS 時務必勾選下列選項。（如果忘記勾選，Microsoft Office 的 COM 介面會失效，而且安裝後再修改可能沒有作用，就需要從本文的第一步重新開始。）
![安裝 WPS 時需要勾選的選項](/dist-tutorial/ppt-com/6.png)


### 階段性小結（大多數情況到這裡就能解決）
如果你發現 COM 已經恢復，那麼恭喜你！但如果 Microsoft Office 還是不行（如果你安裝的是 32 位元的 WPS，會發現 WPS 反而可以），請繼續跟著教學操作。

### 深入分析更複雜的問題
這通常是第三方程式把 32 位元 COM 介面的登錄資訊弄壞了。但 PowerPoint 一般安裝的是 64 位元或 ARM64 版本，無法覆蓋先前錯誤的登錄檔；而 WPS 通常是 32 位元，就能正確覆蓋並被識別到。64 位元的 WPS 應該也無法識別，所以接下來我們依照步驟開始修復。

### 五、重複步驟
重複步驟一到三：全部解除安裝、重新啟動，然後修復。接著用 Office Tools Plus 安裝 32 位元 /arm（32 位元）的 Office。（我們只是用 32 位元版本修復 32 位元的登錄檔；如果你最終打算使用 64 位元，就在 32 位元安裝完成後解除安裝，再安裝 64 位元。）

### 六、部署 32 位元 /arm（32 位元）的 Microsoft Office
選擇部署 32 位元的 Office（務必勾選 Word、Excel、PowerPoint 這三套基本元件）。
![在 Office Tools Plus 中部署 32 位元 Office](/dist-tutorial/ppt-com/7.png)
> 如果你只使用 WPS，或沒有 Office 的啟用授權，都沒有關係。我們只是下載來修復，不需要啟用。

點選「部署」並耐心等待安裝完成。安裝完成後，開啟任一套件並同意授權合約。
![開啟 Office 並同意授權合約](/dist-tutorial/ppt-com/8.png)

### 階段性小結
這時你會發現新安裝的 Office 的 COM 介面已經正常。如果你原本就打算使用 32 位元的 Office，就不必繼續下面的教學了。

### 七、強制解除安裝 32 位元的 Microsoft Office
和步驟三一樣，直接用 Office Tools Plus 解除安裝，不要用官方的解除安裝方式。（官方的解除安裝會還原安裝前備份的登錄檔，登錄檔又會變回原本錯誤的樣子，等於白做。）
![用 Office Tools Plus 移除 32 位元 Office](/dist-tutorial/ppt-com/9.png)
### 八、重新安裝你需要的軟體
現在可以依照需求，安裝任何架構的 Office。
請依照步驟四操作，務必注意安裝順序，以及安裝 WPS 時需要勾選的選項。

### 階段性小結
如果你發現 COM 已經恢復，那麼恭喜你！但如果 32 位元 Microsoft Office 中原本正常的 COM，在安裝 64 位元 WPS 之後又不行了，就表示 64 位元的 COM 也損壞了。這時請從步驟五重新開始，只是這次安裝的是 64 位元 /arm64 的 Microsoft Office。

最後，希望這篇文章能幫到你。
