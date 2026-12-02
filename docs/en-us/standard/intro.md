---
title: UInk Specification
---

**UInk is an open file format for digital ink.** A single `.uink` file can hold an entire whiteboard, or all the annotations on a whole PowerPoint deck: multiple pages, multiple screens, strokes, shapes, images and PDFs. Different annotation and whiteboard apps read and write it by the same rules, so when you open it in another app, every stroke is right where it was.

::: tip UInk 1.1
The current version is `Header.version = 11`. For the changes from 1.0 to 1.1, see [Versions and Changes](version).
:::

## Two key features

### Universal

UInk divides its features into five levels. Implementing only the most basic level, **Core** (multiple pages, strokes and basic shapes), is enough to display the main content of any UInk file correctly; higher levels also preserve highlighters, dashed lines, images, PowerPoint binding and more. When an app meets content it does not support, there is a defined fallback, so the file still opens.

→ [Levels and Certification](levels) · [Compatibility and Fallback](compatibility)

### All in one

All the pages of a whiteboard, and the annotations on every slide of a PowerPoint deck, live in the same `.uink` file. A file can contain several scenarios at once (screen annotation, whiteboard, PowerPoint), several screens and several layers; when you turn a whiteboard page or move to another slide, only the changed page needs to be appended to the end of the file.

→ [Main Ink File](file/main) · [Saving, Appending and Recovery](incremental)

## Files

::: file-tree

- lesson.uink main file: MessagePack object stream
- lesson.uink.extra resource package: ZIP, optional
  - images
    - diagram.png
  - documents
    - handout.pdf

:::

- The **main file** `filename.uink` is a sequence of [MessagePack](https://msgpack.org/) objects that stores every page, stroke, shape and media reference. It is always the authoritative source of the content.
- The **resource package** `filename.uink.extra` is a ZIP that stores images, PDFs, audio, video and other resources. It may be absent. When resources are missing, strokes and shapes are displayed as usual.

## Structure at a glance

<!-- visual: overview — 一个 .uink 拆开：Header → Header Extension（屏幕、场景）→ 一个个 Canvas（页面）→ 每页上的 Ink、Shape、Media、Clear -->
<UInkFileStream />

| Block | Purpose |
| --- | --- |
| [Header](blocks/header) | Start of the file: identity and version |
| [Header Extension](blocks/headerextension) | Registers screens (Device) and scenarios (Workspace); optional |
| [Canvas](blocks/canvas) | One page (one layer on one screen), plus page number, background, PowerPoint binding, pan and zoom |
| [Ink](blocks/ink) | One stroke: normal pen, highlighter, eraser |
| [Shape](blocks/shape) | One shape: line, rectangle, circle, polygon; complex shapes are made of several parts |
| [Media](blocks/media) | One image, one PDF page, one audio or video clip |
| [Clear](blocks/clear) | One clear that can be undone |

## Design trade-offs

- **Content and layout match, pixels may not.** Stroke curve interpolation, anti-aliasing and arrowhead shapes may differ between apps; point positions, widths, colors and order must match.
- **Fast saving, safe against crashes.** While writing, an app can append to the end of the file every time the pen is lifted; if the app crashes, at most the last unfinished object is lost.
- **Redo is not saved.** The file stores the current content and undo groups; the undo granularity is up to the app.
- **Unknown content can be skipped.** Older apps skip the blocks and fields added by newer versions and display the rest as usual.

## Where to start

| You want to | Read |
| --- | --- |
| Write a minimal reader that can display UInk first | [Quick Start](quick-start) |
| Decide which level to implement | [Levels and Certification](levels) |
| Check the rules one by one | The numbered rules on each block page, and [Conformance and Samples](conformance) |
| Have an AI assistant help you implement | [Single-file spec](/dist-standard/uink-v11/spec.md) (in Chinese), [llms.txt](/standard/llms.txt) |
| Look up what a term means | [Glossary](glossary) |
