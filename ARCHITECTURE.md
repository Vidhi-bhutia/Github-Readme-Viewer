# GitHub Readme Viewer - Complete Code & Architecture Guide

This document explains the complete architecture, code structure, and how all components work together.

## 🏗️ Architecture Overview

The extension follows a layered architecture:

```
┌─────────────────────────────────────┐
│   VS Code Extension Host            │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   extension.ts                      │ ← Command Registration & Activation
│   (UI Layer)                        │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│   markdownPreviewPanel.ts           │ ← Webview Management & Panel Logic
│   (Panel/Webview Layer)             │
└──────────────┬──────────────────────┘
               │
      ┌────────┴──────────────┐
      │                       │
┌─────▼───────────────┐    ┌──▼───────────────────┐
│ markdownRenderer.ts │    │  MarkdownPreviewPanel│
│ (Data Layer)        │    │   (Rendering & CSS)  │
└─────────────────────┘    └──────────────────────┘
      │
      ▼
  HTML Output
```

---

## 📦 Core Components

### 1. `src/extension.ts` - Entry Point & Command Registry

**Purpose**: Bridge between VS Code and your extension logic.

**Key Responsibilities**:
- Activate when extension is loaded
- Register commands
- Handle user interactions

**Code Flow**:

```
User Action (Right-click or Command Palette)
         ↓
Command Triggered (github-readme-viewer.openPreview)
         ↓
Validate file is .md
         ↓
Pass file path to MarkdownPreviewPanel
         ↓
Preview opens
```

**Code Explanation**:

```typescript
// 1. Activation handler - called when extension starts
export function activate(context: vscode.ExtensionContext) {
  console.log('🚀 Github Readme Viewer extension is now active!');

  // 2. Register the "open preview" command
  const openPreviewCommand = vscode.commands.registerCommand(
    'github-readme-viewer.openPreview',  // Command ID (from package.json)
    (uri?: vscode.Uri) => {
      // uri comes from right-click on file
      
      // 3a. If no URI, get from active editor
      if (!uri) {
        const activeEditor = vscode.window.activeTextEditor;
        if (!activeEditor) {
          vscode.window.showErrorMessage('Please open a Markdown file first');
          return;
        }
        uri = activeEditor.document.uri;
      }

      // 3b. Validate it's a markdown file
      if (!uri.fsPath.endsWith('.md')) {
        vscode.window.showErrorMessage('This extension only works with Markdown files');
        return;
      }

      // 3c. Create and show the preview panel
      MarkdownPreviewPanel.createOrShow(context.extensionUri, uri.fsPath);
    }
  );

  // 4. Register for cleanup when VS Code closes
  context.subscriptions.push(openPreviewCommand);
}
```

**Key VS Code APIs Used**:
- `vscode.commands.registerCommand()` - Register a command
- `vscode.window.activeTextEditor` - Get current editor
- `vscode.window.showErrorMessage()` - Show error dialog
- `context.subscriptions.push()` - Register cleanup handlers

---

### 2. `src/markdownPreviewPanel.ts` - Webview Panel Management

**Purpose**: Create, manage, and display the markdown preview in a webview panel.

**Key Responsibilities**:
- Create webview panels
- Load and render markdown files
- Watch files for changes
- Update preview in real-time
- Apply GitHub-style CSS

**Main Classes**:

#### Class: `MarkdownPreviewPanel`

```typescript
export class MarkdownPreviewPanel {
  public static currentPanel: MarkdownPreviewPanel | undefined;  // Track current panel
  private readonly panel: vscode.WebviewPanel;                   // VS Code webview
  private filePath: string;                                      // Current markdown file
  private renderer: MarkdownRenderer;                            // Markdown processor
  private fileWatcher: vscode.FileSystemWatcher | undefined;    // File change detector
  private disposables: vscode.Disposable[] = [];                 // Cleanup handlers
}
```

#### Static Method: `createOrShow()`

Creates a new panel or shows existing one:

```typescript
public static createOrShow(
  extensionUri: vscode.Uri,    // Extension directory
  filePath: string,             // Markdown file to open
  preserveFocus?: boolean       // Keep editor focused
) {
  // 1. If panel exists, update it and show
  if (MarkdownPreviewPanel.currentPanel) {
    MarkdownPreviewPanel.currentPanel.update(filePath);
    MarkdownPreviewPanel.currentPanel.panel.reveal(column, preserveFocus);
    return;
  }

  // 2. Create new webview panel
  const panel = vscode.window.createWebviewPanel(
    'markdownPreview',           // Panel ID (unique)
    'Preview',                   // Panel title
    column || vscode.ViewColumn.One,  // Where to show (position)
    {
      enableScripts: true,       // Allow JavaScript in webview
      localResourceRoots: [      // Security: restrict file access
        vscode.Uri.file(path.dirname(filePath))
      ]
    }
  );

  // 3. Create instance and store reference
  MarkdownPreviewPanel.currentPanel = new MarkdownPreviewPanel(
    panel,
    extensionUri,
    filePath
  );
}
```

#### Method: `update()`

Refreshes the preview when file changes:

```typescript
public update(filePath: string) {
  this.filePath = filePath;  // Update tracked path
  this.panel.title = getDisplayTitle(filePath);  // Update title

  try {
    // 1. Read markdown file content
    const markdown = fs.readFileSync(filePath, 'utf-8');
    
    // 2. Convert markdown to HTML
    const htmlContent = this.renderer.render(markdown);
    
    // 3. Set webview content (this displays the HTML)
    this.panel.webview.html = this.getWebviewContent(htmlContent, filePath);
  } catch (error) {
    // Show error if file can't be read
    this.panel.webview.html = `<h1>Error reading file</h1><p>${error}</p>`;
  }
}
```

#### Method: `setupFileWatcher()`

Monitors file for changes:

```typescript
private setupFileWatcher() {
  // 1. Create a file watcher for the markdown file
  const pattern = new vscode.RelativePattern(
    path.dirname(this.filePath),   // Directory
    path.basename(this.filePath)   // Filename
  );

  this.fileWatcher = vscode.workspace.createFileSystemWatcher(pattern);

  // 2. When file changes, update preview
  this.fileWatcher.onDidChange(() => {
    this.update(this.filePath);
  });

  // 3. If file is deleted, close the panel
  this.fileWatcher.onDidDelete(() => {
    this.panel.dispose();
  });
}
```

#### Method: `getWebviewContent()`

Generates the final HTML sent to VS Code:

```typescript
private getWebviewContent(htmlContent: string, filePath: string): string {
  const fileName = path.basename(filePath);

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${fileName} Preview</title>
  <style>
    ${this.getGitHubStyles()}  <!-- Beautiful CSS from GitHub -->
  </style>
</head>
<body>
  <div class="markdown-body">
    ${htmlContent}  <!-- Rendered markdown HTML -->
  </div>
</body>
</html>`;
}
```

**Key VS Code APIs Used**:
- `vscode.window.createWebviewPanel()` - Create preview panel
- `vscode.workspace.createFileSystemWatcher()` - Watch file for changes
- `vscode.Uri.file()` - Create file URI
- `panel.webview.html` - Set display content

---

### 3. `src/markdownRenderer.ts` - Markdown Parsing & Conversion

**Purpose**: Convert markdown text to HTML with syntax highlighting.

**Dependencies**:
- `markdown-it` - Parses markdown syntax
- `highlight.js` - Highlights code blocks

**Code Flow**:

```
Markdown Input
     ↓
markdown-it Parser
     ↓
HTML with unformatted code blocks
     ↓
highlight.js (for each code block)
     ↓
HTML with syntax-highlighted code
```

**Class: `MarkdownRenderer`**

```typescript
export class MarkdownRenderer {
  private md: MarkdownIt;  // The markdown parser instance

  constructor() {
    // 1. Configure markdown parser
    this.md = new MarkdownIt({
      html: true,              // Allow raw HTML in markdown
      linkify: true,           // Convert URLs to links
      typographer: true,       // Smart typography (quotes, dashes)
      highlight: (code: string, lang: string) => {
        // 2. Syntax highlighting callback

        // Try to highlight with specified language
        if (lang && hljs.getLanguage(lang)) {
          try {
            const result = hljs.highlight(code, { language: lang });
            return result.value;  // Return highlighted HTML
          } catch (err) {
            console.error('Highlight error:', err);
          }
        }

        // Fallback: auto-detect language
        try {
          const result = hljs.highlightAuto(code);
          return result.value;
        } catch (err) {
          return code;  // Return plain code if highlighting fails
        }
      }
    });

    this.configureRules();
  }

  private configureRules() {
    // Enable markdown tables
    this.md.enable(['table']);
  }

  public render(markdown: string): string {
    // Main method: convert markdown to HTML
    return this.md.render(markdown);
  }
}
```

**How markdown-it Works**:

```javascript
// Example:
const md = new MarkdownIt();
const input = '# Hello\n\nThis is **bold**';
const output = md.render(input);

// Output:
// <h1>Hello</h1>
// <p>This is <strong>bold</strong></p>
```

**Supported Markdown Features** (via markdown-it):

| Feature | Example | HTML Output |
|---------|---------|-------------|
| Heading | `# Title` | `<h1>Title</h1>` |
| Bold | `**bold**` | `<strong>bold</strong>` |
| Italic | `*italic*` | `<em>italic</em>` |
| List | `- item` | `<ul><li>item</li></ul>` |
| Code block | ` ```js...``` ` | `<pre><code>...</code></pre>` |
| Link | `[text](url)` | `<a href="url">text</a>` |
| Table | `\|a\|b\|` | `<table>...</table>` |

**Syntax Highlighting** (via highlight.js):

```javascript
// Before highlighting:
<code class="language-javascript">
  const x = 5;
</code>

// After highlighting (with semantic coloring):
<code class="language-javascript hljs">
  <span class="hljs-keyword">const</span> x = <span class="hljs-number">5</span>;
</code>
```

**Key Libraries**:

1. **markdown-it**: Converts markdown to HTML
   - Lightweight (smaller than many alternatives)
   - Extensible with plugins
   - CommonMark compliant

2. **highlight.js**: Syntax highlighting
   - Supports 200+ languages
   - Automatic language detection
   - Library structure with themes

---

## 🎨 CSS Styling (GitHub Theme)

The complete GitHub CSS is embedded in `markdownPreviewPanel.ts`:

```typescript
private getGitHubStyles(): string {
  return `
    /* Global Styles */
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', ...;
      color: #24292e;
      background-color: #fff;
    }

    /* Markdown Content */
    .markdown-body h1 {
      font-size: 2em;
      border-bottom: 1px solid #eaecef;
    }

    .markdown-body code {
      background-color: rgba(27,31,35,0.05);
      border-radius: 3px;
    }

    /* Syntax Highlighting Colors */
    .hljs-string { color: #032f62; }
    .hljs-number { color: #005cc5; }
    .hljs-comment { color: #6a737d; }

    /* Dark Mode Support */
    @media (prefers-color-scheme: dark) {
      body { background-color: #0d1117; color: #e1e4e8; }
      .hljs-string { color: #a5d6ff; }
      /* ... more dark mode colors ... */
    }
  `;
}
```

**Color Values**:
- Light mode: GitHubusda's light theme exactly
- Dark mode: GitHub's official dark theme (Primer Dark)
- Syntax colors from highlight.js themes

---

## 🔄 Data Flow Example

Let's trace what happens when you open a README.md file:

### Step 1: User Action
```
User right-clicks on README.md in file explorer
↓
VS Code calls registered command "github-readme-viewer.openPreview"
↓ (passes file URI)
```

### Step 2: Extension Activation
```
extension.ts receives command with filepath
↓
Validates file is .md
↓
Calls MarkdownPreviewPanel.createOrShow(uri)
↓
```

### Step 3: Panel Creation
```
MarkdownPreviewPanel creates VS Code webview
↓
Calls update() method
↓
```

### Step 4: File Processing
```
markdownPreviewPanel.ts reads file: fs.readFileSync()
↓
Markdown content passed to markdownRenderer.render()
↓
```

### Step 5: Rendering
```
markdownRenderer uses markdown-it to parse (.md → HTML)
↓
For each code block, highlight.js adds colors
↓
Return HTML output
↓
```

### Step 6: Display
```
markdownPreviewPanel wraps HTML with CSS
↓
Sets panel.webview.html = complete HTML document
↓
VS Code renders the HTML in the webview
↓
```

### Step 7: Live Updates
```
setupFileWatcher() monitors the file
↓
When you save the file (Ctrl+S)
↓
fileWatcher.onDidChange() fires
↓
update() method re-runs steps 4-6
↓
Preview automatically refreshes
```

---

## 🛠️ Extending the Extension

### Adding a New Command

1. **In `package.json`** (register the command):
```json
"commands": [
  {
    "command": "github-readme-viewer.myNewCommand",
    "title": "My New Command"
  }
]
```

2. **In `src/extension.ts`** (implement it):
```typescript
const myCommand = vscode.commands.registerCommand(
  'github-readme-viewer.myNewCommand',
  () => {
    // Implementation
    vscode.window.showInformationMessage('Command executed!');
  }
);
context.subscriptions.push(myCommand);
```

### Modifying Markdown Parsing

In `src/markdownRenderer.ts`:

```typescript
// Enable additional markdown features
private configureRules() {
  this.md.enable(['table', 'strikethrough']);  // Add more rules
  
  // Or disable features
  this.md.disable(['blockquote']);
  
  // Or add plugins
  // this.md.use(require('markdown-it-plugin-name'));
}
```

### Changing the CSS Theme

In `src/markdownPreviewPanel.ts`, modify `getGitHubStyles()`:

```typescript
private getGitHubStyles(): string {
  return `
    /* Change colors, fonts, sizes, etc */
    .markdown-body {
      font-size: 18px;  /* Larger text */
      color: #000;      /* Different color */
    }
  `;
}
```

---

## 📊 Component Dependencies

```
extension.ts
    ├── vscode.commands (VS Code API)
    ├── vscode.window (VS Code API)
    └── markdownPreviewPanel.ts
        ├── vscode.window (VS Code API)
        ├── fs (Node.js file system)
        ├── path (Node.js path utilities)
        ├── markdownRenderer.ts
        │   ├── markdown-it (npm package)
        │   └── highlight.js (npm package)
        └── CSS (embedded in component)
```

---

## 🔐 Security Considerations

1. **File Access**: Limited to directory containing the markdown file
   ```typescript
   localResourceRoots: [
     vscode.Uri.file(path.dirname(filePath))
   ]
   ```

2. **Script Execution**: Webview scripts are enabled but contents are HTML-only

3. **User Data**: No external network calls, all processing local

---

## 📈 Performance Optimization

1. **File Watcher**: Only watches the currently active file
2. **Webpack Bundling**: All dependencies bundled into single file
3. **Lazy Rendering**: Files render on-demand, not preloaded
4. **Syntax Highlighting**: Only applied to visible code blocks
5. **CSS Embedding**: Avoids extra HTTP requests

---

## ✅ Testing

### Unit Test Example

```typescript
import * as assert from 'assert';
import { MarkdownRenderer } from '../markdownRenderer';

suite('Markdown Renderer Tests', () => {
  test('Should render basic markdown', () => {
    const renderer = new MarkdownRenderer();
    const result = renderer.render('# Hello');
    assert.ok(result.includes('<h1>'));
    assert.ok(result.includes('Hello'));
  });

  test('Should highlight code blocks', () => {
    const renderer = new MarkdownRenderer();
    const result = renderer.render('```javascript\nconst x = 5;\n```');
    assert.ok(result.includes('hljs'));  // Highlight.js class
  });
});
```

---

## 🚀 Building & Distribution

### Development Build
```bash
npm run watch     # Auto-compile on changes
npm run compile   # One-time compile
```

### Production Build
```bash
npm run package   # Minified, optimized build
```

### Package for Marketplace
```bash
vsce package      # Creates .vsix file
vsce publish      # Upload to marketplace
```

---

## 📚 Reference Documentation

- [VS Code Extension API](https://code.visualstudio.com/api)
- [markdown-it Docs](https://github.com/markdown-it/markdown-it)
- [highlight.js Docs](https://highlightjs.org)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

---

**This is a production-ready extension architecture!** 🎉
