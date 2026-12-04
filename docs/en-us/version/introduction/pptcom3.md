---
title: PPT Presentation Helper 3
---

The all-new **PPT Presentation Helper 3** is here. With this update, Inkeys can follow your slideshow even on devices where the COM registration is broken. It's more compatible, more robust, and handles many more edge cases.

## Highlights

- [x] Detects PowerPoint even when its COM registration is broken.
- [x] Switches dynamically, preferring the slideshow window on top.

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

- [x] Works with versions as old as **Microsoft PowerPoint 2007** and **Kingsoft WPS 2013**.

<SwiperSelf
  :items='["/dist-pptcom3/1.png", "/dist-pptcom3/2.png"]'
  effect="flip"
  :height="450"
/>

- [x] Combines polling with event registration, so it keeps working even when COM is too damaged to register events.

## Other improvements

- [x] Connects to WPS even when "Compatible with third-party systems and software" is not checked in WPS.
- [ ] Reading a lower-privilege PowerPoint from a higher-privilege process (for example, Inkeys running as administrator reading PowerPoint running as a normal user).

## Behind the scenes

This update took about 60 hours of development, far more than expected (the plan was 10 hours at most, but one problem led to another). If you want to build on this solution, please follow the **GNU General Public License v3.0** and the **[Inkeys Terms of Use](/en-us/tos)**, and respect the work behind it: credit Inkeys and include its copyright notice in your open-source README. Otherwise, see the Terms of Use for the consequences.

The author wrote a detailed development diary in chronological order. Here's a summary:

- **Early stage**: PowerPoint objects are now found through the Running Object Table (ROT), which works even when the related registry entries are broken. Slideshow windows get three priority levels (has Application and ActivePresentation; has SlideShowWindow; the slideshow window is active or focused), and the helper rebinds dynamically based on them. When event registration fails, it polls the current slide every 500 ms.
- **Alpha stage**: COM breakage usually comes from mixing WPS and Microsoft Office with different bitness or in the wrong installation order, which leaves the objects from the ROT impossible to early-bind. Switching to `dynamic` calls brought a long fight with disappearing properties, a window handle that couldn't be read (solved by matching the window title and position instead), and RCW reference counts that must be released exactly, or PowerPoint stays stuck in the background.
- **Beta stage**: one WPS quirk after another, such as slideshow window sizes reported in slide proportions, WPS 2019 returning no window properties, WPS 2013 calling itself Microsoft PowerPoint, and properties briefly failing at the moment a slideshow starts, which needed a retry.
- **Done**: every problem was solved. The author also notes that AI tools helped only a little with debugging; for now they're better at routine chores, while the core code still has to be written by hand.

The full diary is available in the [original Simplified Chinese version](/version/introduction/pptcom3#技术交流).

## Source code
<https://github.com/Alan-CRL/Inkeys/blob/main/PptCOM/PptCOM.cs>

---
