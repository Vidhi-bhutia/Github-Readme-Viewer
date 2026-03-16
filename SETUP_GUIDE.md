# GitHub Readme Viewer - Complete Setup & Development Guide

This guide covers everything you need to know to set up, develop, and use the GitHub Readme Viewer extension.

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Prerequisites](#prerequisites)
3. [Installation & Setup](#installation--setup)
4. [Development](#development)
5. [Building & Packaging](#building--packaging)
6. [Testing](#testing)
7. [Debugging](#debugging)
8. [Publishing](#publishing)

---

## Project Overview

**GitHub Readme Viewer** is a VS Code extension that renders Markdown files with GitHub-style formatting and syntax highlighting. It provides a beautiful, real-time preview of how your markdown will look when pushed to GitHub.

### Key Technologies

- **VS Code API** - Extension framework
- **markdown-it** - Markdown parsing library
- **highlight.js** - Syntax highlighting engine
- **TypeScript** - Type-safe development
- **Webpack** - Module bundling

### Project Structure

```
github-readme-viewer/
├── src/
│   ├── extension.ts              # Main extension activation
│   ├── markdownRenderer.ts       # Markdown → HTML conversion
│   ├── markdownPreviewPanel.ts   # Webview panel management
│   └── test/
│       └── suite/
│           └── extension.test.ts # Test suite
├── dist/                         # Compiled output (generated)
├── out/                          # Test output (generated)
├── .vscode/
│   ├── launch.json              # Debug configuration
│   ├── settings.json            # Editor settings
│   └── tasks.json               # Build tasks
├── package.json                 # Extension manifest & dependencies
├── tsconfig.json                # TypeScript configuration
├── webpack.config.js            # Webpack bundling config
├── eslint.config.mjs            # Linting configuration
└── README.md                    # Extension documentation
```

---

## Prerequisites

Before setting up the project, ensure you have:

### Required Software

- **Node.js** v16.0.0 or higher
  - Download from [nodejs.org](https://nodejs.org)
  - Verify: `node --version`

- **npm** v7.0.0 or higher (comes with Node.js)
  - Verify: `npm --version`

- **Git** v2.25.0 or higher
  - Download from [git-scm.com](https://git-scm.com)
  - Verify: `git --version`

- **Visual Studio Code** v1.110.0 or higher
  - Download from [code.visualstudio.com](https://code.visualstudio.com)

### Recommended VS Code Extensions (for development)

```
- ES7+ React/Redux/React-Native snippets
- TypeScript Vue Plugin
- ESLint
- Prettier
```

---

## Installation & Setup

### Step 1: Clone or Download the Repository

```bash
# Clone using Git
git clone https://github.com/Vidhi-bhutia/Github-Readme-Viewer.git
cd github-readme-viewer

# Or download the ZIP file and extract it
```

### Step 2: Install Dependencies

```bash
# Install all required npm packages
npm install

# This will install:
# - markdown-it (markdown parsing)
# - highlight.js (syntax highlighting)
# - VS Code API types and dependencies
# - Development tools (webpack, typescript, eslint, etc.)
```

### Step 3: Open in VS Code

```bash
# Open the current directory in VS Code
code .

# Or open from VS Code: File → Open Folder
```

### Step 4: Verify Installation

Check that all files are present:
- ✅ `src/extension.ts`
- ✅ `src/markdownRenderer.ts`
- ✅ `src/markdownPreviewPanel.ts`
- ✅ `package.json`
- ✅ `node_modules/` folder

---

## Development

### Building the Extension

#### Compile TypeScript to JavaScript

```bash
# One-time compilation
npm run compile

# Watch mode (auto-recompile on file changes)
npm run watch
```

The compiled output is written to `dist/extension.js`.

#### Build Output

When you run `npm run compile`, Webpack:
1. Bundles all TypeScript files into a single file
2. Includes all dependencies (markdown-it, highlight.js)
3. Outputs to `dist/extension.js`
4. Creates a source map for debugging

### Understanding the Code

#### `src/extension.ts` - Main Entry Point

This file is executed when the extension is activated. It:
1. Registers two commands:
   - `github-readme-viewer.openPreview` - Opens preview in current column
   - `github-readme-viewer.openPreviewSide` - Opens preview to the side
2. Handles command execution
3. Validates that a `.md` file is open

```typescript
// Example: Registering a command
const openPreviewCommand = vscode.commands.registerCommand(
  'github-readme-viewer.openPreview',
  (uri?: vscode.Uri) => {
    // Implementation here
  }
);
```

#### `src/markdownRenderer.ts` - Markdown to HTML Conversion

This file handles converting markdown to HTML with syntax highlighting:

```typescript
// Initialize markdown parser
const md = new MarkdownIt({
  html: true,
  linkify: true,
  highlight: (code, lang) => {
    // Use highlight.js for syntax highlighting
  }
});

// Convert markdown to HTML
const html = md.render(markdownContent);
```

Key features:
- **HTML rendering** - Allows raw HTML in markdown
- **Link auto-detection** - Automatically creates links from URLs
- **Syntax highlighting** - Colors code blocks based on language
- **Support for 200+ languages** - Via highlight.js

#### `src/markdownPreviewPanel.ts` - Webview Panel Management

This file manages the VS Code Webview panel that displays the preview:

```typescript
// Create a new webview panel
const panel = vscode.window.createWebviewPanel(
  'markdownPreview',           // Panel ID
  'Preview',                   // Title
  vscode.ViewColumn.One,       // Position
  { enableScripts: true }      // Options
);

// Set the HTML content
panel.webview.html = htmlContent;

// Watch file for changes
fileWatcher.onDidChange(() => {
  panel.webview.html = updatedHtml;
});
```

Key features:
- **File watching** - Auto-updates when file is saved
- **Multiple panels** - Can open multiple previews
- **Side panel support** - Opens preview next to editor
- **GitHub styling** - Complete CSS styling (embedded)

### Making Changes

#### Example: Modify CSS Styling

In `src/markdownPreviewPanel.ts`, find the `getGitHubStyles()` method:

```typescript
private getGitHubStyles(): string {
  return `
    /* Modify these styles */
    .markdown-body h1 {
      color: #333;
      font-size: 2em;
    }
  `;
}
```

#### Example: Add New Markdown Parser Feature

In `src/markdownRenderer.ts`:

```typescript
// In the constructor
this.md = new MarkdownIt({
  // Add new options here
  breaks: true,  // Enable line breaks
  typographer: true  // Enable typography
});
```

#### Example: Add New Command

In `src/extension.ts`:

```typescript
// Add a new command registration
const newCommand = vscode.commands.registerCommand(
  'github-readme-viewer.newCommand',
  () => {
    // Implementation
  }
);

context.subscriptions.push(newCommand);
```

Also update `package.json`:

```json
"contributes": {
  "commands": [
    {
      "command": "github-readme-viewer.newCommand",
      "title": "My New Command"
    }
  ]
}
```

---

## Building & Packaging

### Production Build

```bash
# Create optimized production bundle
npm run package

# This creates:
# - dist/extension.js (minified and optimized)
# - dist/extension.js.map (source map for debugging)
```

### Creating a VSIX Package

To packaging the extension as a `.vsix` file for distribution:

```bash
# Install vsce (VS Code Extension CLI)
npm install -g vsce

# Create the package
vsce package

# This creates a .vsix file you can:
# - Share with others
# - Upload to VS Code Marketplace
# - Install locally using:
#   code --install-extension github-readme-viewer-0.0.1.vsix
```

### CI/CD Pipeline Example (GitHub Actions)

Create `.github/workflows/build.yml`:

```yaml
name: Build and Package

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node-version: [16.x, 18.x, 20.x]
    
    steps:
    - uses: actions/checkout@v3
    - uses: actions/setup-node@v3
      with:
        node-version: ${{ matrix.node-version }}
    
    - run: npm install
    - run: npm run lint
    - run: npm run compile
    - run: npm test
```

---

## Testing

### Running Tests

```bash
# Run the test suite
npm test

# Run tests with coverage
npm run test -- --coverage

# Watch mode for tests
npm run watch-tests
```

### Test Structure

Tests are located in `src/test/suite/`:

```
src/test/
├── index.ts           # Test runner setup
├── runTest.ts         # Test execution
└── suite/
    └── extension.test.ts  # Your tests here
```

### Writing Tests

Example test in `src/test/suite/extension.test.ts`:

```typescript
import * as assert from 'assert';
import * as vscode from 'vscode';

suite('Extension Test Suite', () => {
  vscode.window.showInformationMessage('Start all tests.');

  test('Extension should be activated', async () => {
    const extension = vscode.extensions.getExtension(
      'yourusername.github-readme-viewer'
    );
    assert.ok(extension);
  });

  test('Command should be registered', async () => {
    const commands = await vscode.commands.getCommands();
    assert.ok(commands.includes('github-readme-viewer.openPreview'));
  });
});
```

---

## Debugging

### Debug Mode (F5)

1. Open the project in VS Code
2. Press **F5** or go to Run → Start Debugging
3. A new VS Code window opens with the extension loaded
4. Set breakpoints by clicking in the gutter
5. Use the Debug Console to inspect values

### Debug Configuration

The `.vscode/launch.json` file configures debugging:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Run Extension",
      "type": "extensionHost",
      "request": "launch",
      "args": ["--extensionDevelopmentPath=${workspaceFolder}"],
      "outFiles": ["${workspaceFolder}/dist/**/*.js"]
    }
  ]
}
```

### Common Debugging Techniques

#### Log Output to Debug Console

```typescript
console.log('Debug message:', value);
console.error('Error message:', error);
```

Check output in VS Code's **Debug Console** tab.

#### Inspect Extension Activation

Add logging to `extension.ts`:

```typescript
export function activate(context: vscode.ExtensionContext) {
  console.log('Extension activating...');
  
  // Your code here
  
  console.log('Extension activated!');
}
```

#### Check Registered Commands

In the Debug Console:

```javascript
// List all registered commands
vscode.commands.getCommands(true).then(cmds => {
  console.log('Registered commands:', cmds);
});
```

---

## Publishing

### Register in VS Code Marketplace

1. Create a publisher account on [https://marketplace.visualstudio.com](https://marketplace.visualstudio.com)
2. Get a Personal Access Token (PAT)

### Update Package Version

In `package.json`:

```json
{
  "version": "1.0.0",
  "publisher": "yourusername",
  "name": "github-readme-viewer"
}
```

### Publish to Marketplace

```bash
# Install vsce if not already installed
npm install -g vsce

# Login to VS Code Marketplace
vsce login yourusername

# Publish the extension
vsce publish

# Or publish and increment version automatically
vsce publish minor  # Increments minor version
vsce publish major  # Increments major version
vsce publish patch  # Increments patch version
```

### Update for New Release

1. Make your changes
2. Test everything (`npm test`)
3. Update `CHANGELOG.md` with changes
4. Update version in `package.json`
5. Commit: `git commit -m "Release v1.0.1"`
6. Tag: `git tag -a v1.0.1 -m "Version 1.0.1"`
7. Push: `git push && git push --tags`
8. Publish: `vsce publish`

---

## Troubleshooting

### Extension Not Loading

- Check that `npm install` completed successfully
- Verify `dist/extension.js` exists
- Check VS Code's Output panel for errors
- Reload VS Code: Ctrl+R (Windows/Linux) or Cmd+R (Mac)

### Syntax Errors

```bash
# Check for TypeScript errors
npm run compile

# Fix linting errors
npm run lint
```

### Performance Issues

- Check file size (very large markdown files may be slow)
- Monitor highlight.js loading time
- Consider splitting large files

### Memory Leaks

Ensure all event listeners are properly disposed:

```typescript
// Always dispose listeners
const disposable = eventEmitter.onDidChange(() => {
  // Handler
});

// Clean up
context.subscriptions.push(disposable);
```

---

## Useful Resources

- [VS Code API Documentation](https://code.visualstudio.com/api)
- [Extension Samples](https://github.com/microsoft/vscode-extension-samples)
- [markdown-it Documentation](https://github.com/markdown-it/markdown-it)
- [highlight.js Documentation](https://highlightjs.org)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

---

## Quick Reference

### Common Commands

```bash
npm install          # Install dependencies
npm run compile      # Build extension
npm run watch        # Watch mode
npm run lint         # Check code style
npm test             # Run tests
npm run package      # Production build
```

### VS Code Shortcuts (in Extension Dev Mode)

| Action | Shortcut |
|--------|----------|
| Reload Window | Ctrl+R / Cmd+R |
| Open Developer Tools | F1 → "Developer: Toggle Developer Tools" |
| Toggle Breakpoint | F9 |
| Start Debugging | F5 |
| Stop Debugging | Shift+F5 |

---

## Support & Contributing

Found a bug or have a feature request? Open an issue on [GitHub](https://github.com/Vidhi-bhutia/Github-Readme-Viewer/issues).

Want to contribute? Follow these steps:
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes and test
4. Commit: `git commit -m "Add my feature"`
5. Push: `git push origin feature/my-feature`
6. Open a Pull Request

---

**Happy coding! 🚀**
