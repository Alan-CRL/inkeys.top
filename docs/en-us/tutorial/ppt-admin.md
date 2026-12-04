---
title: "Microsoft Office/PowerPoint won't run without administrator rights: how to fix it"
---

::: tip Note
This article is also published on CSDN. Both versions are by AlanCRL.
:::

## Introduction
These programs start with administrator rights every time, and their properties have no Compatibility tab. Here's how to edit the registry so Office no longer runs as administrator by default.

## Steps
### Press Win+R and type `regedit`
### Open the first path
Open `HKEY_CURRENT_USER\Software\Microsoft\Windows NT\CurrentVersion\AppCompatFlags\Layers` and look for entries of the programs involved. Delete any you find.

![Delete the program's entries under the first path](/dist-tutorial/ppt-admin/1.png)

### Open the second path
Open `HKEY_LOCAL_MACHINE\SOFTWARE\Microsoft\Windows NT\CurrentVersion\AppCompatFlags\Layers` and look for entries of the programs involved. Delete any you find.
![Delete the program's entries under the second path](/dist-tutorial/ppt-admin/2.png)

### Finally
Restart your PC.

## Note for WPS
If you use WPS, the fix is the same: look for entries containing ksolaunch.exe under these two paths and delete them.
