# 🚀 Quick Start Guide - GitHub Readme Viewer

Get the extension running in just 4 steps!

## Step 1: Build the Extension

```bash
npm run compile
```

This compiles the TypeScript code into JavaScript (`dist/extension.js`).

## Step 2: Start Debugging

Press **F5** in VS Code or go to **Run → Start Debugging**.

A new VS Code window will open with the extension loaded.

## Step 3: Test with a Markdown File

1. In the debug window, open or create a `.md` file
2. Right-click on the markdown file in the explorer
3. Select **"GitHub Readme Viewer: Open Preview"** or **"GitHub Readme Viewer: Open Preview to Side"**

Alternatively, use the Command Palette (Ctrl+Shift+P) and type:
- `GitHub Readme Viewer: Open Preview`
- `GitHub Readme Viewer: Open Preview to Side`

## Step 4: See It Live!

The preview opens showing your markdown with GitHub-style formatting!

Edit the markdown file and save (Ctrl+S / Cmd+S) to see the preview update in real-time.

---

## 📁 Project Structure

```
src/
├── extension.ts              ← Main entry point
├── markdownRenderer.ts       ← Markdown parsing & HTML generation
└── markdownPreviewPanel.ts   ← Webview panel management
```

## 🔍 Key Features Implemented

✅ **Commands**
- `openPreview` - Opens preview in current column
- `openPreviewSide` - Opens preview in side panel

✅ **Markdown Support**
- Headers, bold, italic, code blocks
- Tables, lists, blockquotes
- Syntax highlighting for 200+ languages
- Links, images, HTML content

✅ **GitHub-Style Styling**
- Light and dark mode support
- Matching GitHub's exact CSS
- Responsive design
- Beautiful typography

✅ **Live Preview Updates**
- File watcher monitors changes
- Auto-refresh on save
- Handles file deletion gracefully

---

## 📝 Testing the Extension

### Using the Sample File

1. Press F5 to start debugging
2. In the debug window, open `SAMPLE.md`
3. Right-click → "GitHub Readme Viewer: Open Preview to Side"
4. See the formatted preview on the side panel!

### Making Changes

1. Edit any source file in `src/`
2. Webpack will recompile automatically (watch mode)
3. Reload the debug window (Ctrl+R / Cmd+R) to see changes

---

## ⚙️ Available npm Commands

| Command | Purpose |
|---------|---------|
| `npm run compile` | Build once |
| `npm run watch` | Watch mode (auto-compile) |
| `npm run lint` | Check code style |
| `npm test` | Run tests |
| `npm run package` | Production build |

---

## 🐛 Debugging Tips

### View Console Output
- Open VS Code's Debug Console (Ctrl+Shift+Y)
- See `console.log()` outputs from the extension

### Set Breakpoints
- Click in the gutter next to line numbers
- Execution pauses when breakpoint is hit
- Inspect variables in the Debug panel

### Check Command Registration
In the Debug Console:
```javascript
vscode.commands.getCommands(true).then(cmds => {
  console.log(cmds.filter(c => c.includes('github-readme')));
});
```

---

## ✨ What's Next?

### Customize the Styling
Edit `src/markdownPreviewPanel.ts` → `getGitHubStyles()` method

### Add New Features
- Add new commands in `src/extension.ts`
- Extend markdown parsing in `src/markdownRenderer.ts`
- Modify HTML in `src/markdownPreviewPanel.ts`

### Deploy to Marketplace
See [SETUP_GUIDE.md](SETUP_GUIDE.md) for publishing instructions

---

## 📚 More Information

- Full setup guide: [SETUP_GUIDE.md](SETUP_GUIDE.md)
- Complete README: [README.md](README.md)
- Sample markdown: [SAMPLE.md](SAMPLE.md)
- [VS Code Extension API](https://code.visualstudio.com/api)

---

## 🎯 Troubleshooting

**Preview not opening?**
- Ensure you're opening a `.md` file
- Check the extension is activated (look for "Github Readme Viewer is now active!" in Debug Console)

**Build errors?**
- Run `npm install` to ensure all dependencies are installed
- Check TypeScript errors with `npm run compile`

**Changes not showing?**
- Reload the debug window: Ctrl+R / Cmd+R
- Check for TypeScript compilation errors

---

**Happy coding! 🎉**

Press F5 now to start the debug session!
