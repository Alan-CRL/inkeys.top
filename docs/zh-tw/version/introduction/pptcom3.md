---
title: PPT簡報小幫手 3
---

全新的 **PPT簡報小幫手 3** 已經上線。這次更新讓 COM 註冊損壞的裝置也能順利連動，在提升相容性的同時讓程式碼更加穩健，能應付更多極端情況。

## 重點升級

- [x] 識別 COM 註冊損壞的 PowerPoint。
- [x] 動態切換，優先綁定最上層的放映視窗。

<ArtPlayer
  src="https://1709404.cdn.123clouddisk.com/1709404/transcode/pptcom3re.m3u8?extParams=m3u8&resolutions=1080p&suffix=mp4&from=transcode"
  type="m3u8"
  :autoplay="true"
  :loop="true"
  :muted="true"
  :fullscreen="true"
  :fullscreenWeb="true"
  :hotkey="true"
  :isLive="true"
  :quality="[
    {
      html: '1080P',
      url: 'https://1709404.cdn.123clouddisk.com/1709404/transcode/pptcom3re.m3u8?extParams=m3u8&resolutions=1080p&suffix=mp4&from=transcode',
    },
    {
      html: '720P',
      url: 'https://1709404.cdn.123clouddisk.com/1709404/transcode/pptcom3re.m3u8?extParams=m3u8&resolutions=720p&suffix=mp4&from=transcode',
    },
    {
      default: true,
      html: '480P',
      url: 'https://1709404.cdn.123clouddisk.com/1709404/transcode/pptcom3re.m3u8?extParams=m3u8&resolutions=480p&suffix=mp4&from=transcode',
    },
  ]"
  style="width: 100%; aspect-ratio: 16 / 9;"
/>

- [x] 相容至 **Microsoft PowerPoint 2007** 與 **Kingsoft WPS 2013**。

<SwiperSelf
  :items='["/dist-pptcom3/1.png", "/dist-pptcom3/2.png"]'
  effect="flip"
  :height="450"
/>

- [x] 升級為輪詢與事件註冊雙模式，即使 COM 損壞嚴重、無法註冊事件也能運作。

## 其他升級

- [x] WPS 未勾選「相容第三方系統和軟體」時，也能連線到 WPS。
- [ ] 支援從高權限讀取低權限（例如以系統管理員身分執行的 Inkeys 可以讀取一般使用者權限的 PowerPoint）。

## 技術交流

這次更新的開發週期約 60 小時，過程相當曲折（原本以為頂多 10 小時，沒想到問題一個接一個）。如果你想參考這套方案，請遵守 **GNU General Public License v3.0 開源授權** 與 **[Inkeys 使用條款](/zh-tw/tos)**，尊重他人的勞動成果：在你的開源 README 中加入 Inkeys 的引用標示與 Copyright 標示，否則後果請見使用條款。

作者把整個開發過程寫成了一篇按時間順序的開發手記，以下是摘要：

- **早期階段**：改用 Running Object Table（ROT）尋找 PowerPoint 物件，即使相關登錄檔損壞也能找到；為放映視窗設計三級優先權（有 Application 與 ActivePresentation、有 SlideShowWindow、放映視窗處於啟用或焦點），據此動態重新綁定；事件註冊失敗時改為每 500 毫秒輪詢一次頁碼。
- **Alpha 階段**：發現 COM 損壞往往是 WPS 與 Microsoft Office 混裝、位元數不同且安裝順序錯誤所致，ROT 取得的物件無法早期綁定。改用 `dynamic` 呼叫後，又花了大量時間處理屬性失效、無法取得視窗控制代碼（最後改用視窗標題與位置比對），以及 RCW 參考計數必須精確釋放、否則 PowerPoint 會一直卡在背景的問題。
- **Beta 階段**：逐一處理各版本 WPS 的差異，例如放映視窗尺寸按投影片比例回傳、WPS 2019 不回傳視窗屬性、WPS 2013 自稱 Microsoft PowerPoint，以及進入放映瞬間屬性短暫失效需要重試。
- **完美階段**：問題全部解決。作者也提到，期間嘗試讓 AI 協助除錯幫助有限，現階段 AI 更適合處理雜務，核心程式碼還是要靠自己。

完整手記請見[簡體中文原文](/version/introduction/pptcom3#技术交流)。

## 相關程式碼
<https://github.com/Alan-CRL/Inkeys/blob/main/PptCOM/PptCOM.cs>

---
