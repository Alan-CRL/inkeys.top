---
title: How to enable and play Flash controls in Microsoft Office
---

::: tip Note
This article is also published on CSDN. Both versions are by AlanCRL.
:::

A freshly installed Office doesn't allow Flash components by default, so they either won't play or show a black screen.

This article shows you how to fix that. Everything you need is linked below. This guide applies to mso16, that is Office 2016 and later, including 365.

### Step 1
You need to install Adobe Flash Player on your PC. Note that this is **not** Flash Center (Flash中心); if you have Flash Center installed, uninstall it first. If you already have Flash Player, or another correctly installed version of it (such as Clean Flash Player), skip to step 2.

Download Flash from the official site. You need both the ActiveX and PPAPI versions.

---

Open this page: [click here](https://www.flash.cn/download-wins) (the official Chinese distribution site)
Note: **read the screenshots below before downloading!**

![The official Flash download page](/dist-tutorial/ppt-flash/1.png)
(Yes, even the official site pulls tricks like this!)

**Scroll down**, then download and install the first two items.
![Download the first two installers](/dist-tutorial/ppt-flash/2.png)
After installing, close Office if it's open.

### Step 2
Import the special REG registry files.
Download the archive first: [123pan (no sign-in, no speed limit)](https://www.123912.com/s/duk9-wkQAd)

Open the archive and merge **all three** files into the registry, one after another.

![Merge the three registry files one by one](/dist-tutorial/ppt-flash/3.png)
### All done
Restart Office. You should see a prompt like this:
![The Flash content prompt in Office](/dist-tutorial/ppt-flash/4.png)
Check "I recognize this content. Allow it to play." (我可以识别此内容。运行播放 in the screenshot), then click Continue.

![Flash playing in Office](/dist-tutorial/ppt-flash/5.png)
Great, Flash is playing!

---

You're all set!

### Appendix
In case you're wary of what the REG files contain, here is a preview.

![REG file preview 1](/dist-tutorial/ppt-flash/6.png)
![REG file preview 2](/dist-tutorial/ppt-flash/7.png)
![REG file preview 3](/dist-tutorial/ppt-flash/8.png)
Hope this helps!
