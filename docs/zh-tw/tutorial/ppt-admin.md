---
title: Microsoft Office/PowerPoint 無法以一般使用者權限執行的解決方法
---

::: tip 提示
本文同步發布於 CSDN，作者皆為 AlanCRL。
:::

## 前言
這些程式一啟動就以系統管理員權限執行，而且內容裡沒有「相容性」分頁。下面教你如何修改登錄檔，取消 Office 預設以系統管理員身分執行。

## 步驟
### 按 Win+R，輸入 `regedit`
### 開啟路徑一
開啟 `HKEY_CURRENT_USER\Software\Microsoft\Windows NT\CurrentVersion\AppCompatFlags\Layers`，看看有沒有相關程式，有的話就刪除。

![在路徑一中刪除相關程式的項目](/dist-tutorial/ppt-admin/1.png)

### 開啟路徑二
開啟 `HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion\AppCompatFlags\Layers`，看看有沒有相關程式，有的話就刪除。
![在路徑二中刪除相關程式的項目](/dist-tutorial/ppt-admin/2.png)

### 最後
重新啟動電腦即可。

## 補充
如果你使用的是 WPS，原理相同：同樣在這兩個位置檢查有沒有包含 ksolaunch.exe 的項目，有的話刪除即可。
