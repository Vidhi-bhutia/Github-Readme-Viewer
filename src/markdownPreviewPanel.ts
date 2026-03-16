import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { MarkdownRenderer } from './markdownRenderer';

export class MarkdownPreviewPanel {
	public static currentPanel: MarkdownPreviewPanel | undefined;
	private readonly panel: vscode.WebviewPanel;
	private readonly extensionUri: vscode.Uri;
	private disposables: vscode.Disposable[] = [];
	private filePath: string;
	private renderer: MarkdownRenderer;
	private fileWatcher: vscode.FileSystemWatcher | undefined;

	public static createOrShow(
		extensionUri: vscode.Uri,
		filePath: string,
		preserveFocus?: boolean
	) {
		const column = preserveFocus
			? undefined
			: vscode.ViewColumn.Active;

		// If we already have a panel, show it
		if (MarkdownPreviewPanel.currentPanel) {
			MarkdownPreviewPanel.currentPanel.update(filePath);
			MarkdownPreviewPanel.currentPanel.panel.reveal(column, preserveFocus);
			return;
		}

		// Otherwise, create a new panel
		const panel = vscode.window.createWebviewPanel(
			'markdownPreview',
			this.getDisplayTitle(filePath),
			column || vscode.ViewColumn.One,
			{
				enableScripts: true,
				localResourceRoots: [
					vscode.Uri.file(path.dirname(filePath))
				]
			}
		);

		MarkdownPreviewPanel.currentPanel = new MarkdownPreviewPanel(
			panel,
			extensionUri,
			filePath
		);
	}

	public static createInSide(
		extensionUri: vscode.Uri,
		filePath: string
	) {
		const column = vscode.ViewColumn.Beside;

		const panel = vscode.window.createWebviewPanel(
			'markdownPreview',
			this.getDisplayTitle(filePath),
			column,
			{
				enableScripts: true,
				localResourceRoots: [
					vscode.Uri.file(path.dirname(filePath))
				]
			}
		);

		return new MarkdownPreviewPanel(
			panel,
			extensionUri,
			filePath
		);
	}

	private static getDisplayTitle(filePath: string): string {
		let title = path.basename(filePath);
		if (filePath.includes('README')) {
			title = '📋 ' + title;
		} else {
			title = '📄 ' + title;
		}
		return title + ' Preview';
	}

	private constructor(
		panel: vscode.WebviewPanel,
		extensionUri: vscode.Uri,
		filePath: string
	) {
		this.panel = panel;
		this.extensionUri = extensionUri;
		this.filePath = filePath;
		this.renderer = new MarkdownRenderer();

		// Set the webview's initial html content
		this.update(filePath);

		// Listen for when the panel is disposed
		this.panel.onDidDispose(
			() => this.dispose(),
			null,
			this.disposables
		);

		// Update the content when the file changes
		this.setupFileWatcher();
	}

	private setupFileWatcher() {
		// Watch the markdown file for changes
		const pattern = new vscode.RelativePattern(
			path.dirname(this.filePath),
			path.basename(this.filePath)
		);

		this.fileWatcher = vscode.workspace.createFileSystemWatcher(pattern);

		this.fileWatcher.onDidChange(
			() => {
				this.update(this.filePath);
			},
			null,
			this.disposables
		);

		this.fileWatcher.onDidDelete(
			() => {
				this.panel.dispose();
			},
			null,
			this.disposables
		);
	}

	public update(filePath: string) {
		this.filePath = filePath;
		this.panel.title = MarkdownPreviewPanel.getDisplayTitle(filePath);

		try {
			const markdown = fs.readFileSync(filePath, 'utf-8');
			const htmlContent = this.renderer.render(markdown);
			this.panel.webview.html = this.getWebviewContent(htmlContent, filePath);
		} catch (error) {
			this.panel.webview.html = `
				<html>
				<body style="font-family: monospace; padding: 20px;">
					<h1>Error reading file</h1>
					<p>${error instanceof Error ? error.message : String(error)}</p>
				</body>
				</html>
			`;
		}
	}

	private getWebviewContent(htmlContent: string, filePath: string): string {
		const fileName = path.basename(filePath);

		return `<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>${fileName} - GitHub Readme Viewer</title>
	<style>
		${this.getGitHubStyles()}
	</style>
</head>
<body>
	<div class="markdown-body">
		${htmlContent}
	</div>
</body>
</html>`;
	}

	private getGitHubStyles(): string {
		return `
/* GitHub Markdown Styles */
* {
	box-sizing: border-box;
}

body {
	font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji';
	font-size: 16px;
	line-height: 1.6;
	color: #24292e;
	background-color: #fff;
	padding: 0;
	margin: 0;
}

.markdown-body {
	max-width: 900px;
	margin: 0 auto;
	padding: 45px;
}

/* Headers */
.markdown-body h1,
.markdown-body h2,
.markdown-body h3,
.markdown-body h4,
.markdown-body h5,
.markdown-body h6 {
	margin-top: 24px;
	margin-bottom: 16px;
	font-weight: 600;
	line-height: 1.25;
	border-bottom: 1px solid #eaecef;
	padding-bottom: 0.3em;
}

.markdown-body h1 {
	font-size: 2em;
	margin-top: 0;
}

.markdown-body h2 {
	font-size: 1.5em;
}

.markdown-body h3 {
	font-size: 1.25em;
}

.markdown-body h4 {
	font-size: 1em;
}

.markdown-body h5 {
	font-size: 0.875em;
}

.markdown-body h6 {
	font-size: 0.85em;
	color: #6a737d;
}

/* Lists */
.markdown-body ul,
.markdown-body ol {
	padding-left: 2em;
	margin-top: 0;
	margin-bottom: 16px;
}

.markdown-body ul ul,
.markdown-body ul ol,
.markdown-body ol ul,
.markdown-body ol ol {
	margin-top: 0;
	margin-bottom: 0;
}

.markdown-body li {
	word-wrap: break-word;
}

.markdown-body li>p {
	margin-top: 16px;
}

/* Code blocks and inline code */
.markdown-body code {
	padding: 0.2em 0.4em;
	margin: 0;
	font-size: 85%;
	background-color: rgba(27,31,35,0.05);
	border-radius: 3px;
	font-family: SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace;
}

.markdown-body pre {
	padding: 16px;
	overflow: auto;
	font-size: 85%;
	line-height: 1.45;
	background-color: #f6f8fa;
	border-radius: 6px;
	margin-bottom: 16px;
}

.markdown-body pre code {
	display: inline;
	padding: 0;
	margin: 0;
	overflow: visible;
	line-height: inherit;
	background-color: transparent;
	border-radius: 0;
}

/* Syntax highlighting colors (GitHub style) */
.markdown-body pre code {
	color: #24292e;
}

.hljs {
	background: #f6f8fa;
	color: #24292e;
}

.hljs-string { color: #032f62; }
.hljs-number { color: #005cc5; }
.hljs-literal { color: #005cc5; }
.hljs-attr { color: #6f42c1; }
.hljs-attribute { color: #6f42c1; }
.hljs-title { color: #6f42c1; }
.hljs-name { color: #6f42c1; }
.hljs-type { color: #6f42c1; }
.hljs-selector-id { color: #6f42c1; }
.hljs-selector-class { color: #6f42c1; }
.hljs-selector-attr { color: #6f42c1; }
.hljs-selector-pseudo { color: #6f42c1; }
.hljs-regexp { color: #032f62; }
.hljs-link { color: #032f62; }
.hljs-symbol { color: #005cc5; }
.hljs-bullet { color: #005cc5; }
.hljs-built_in { color: #005cc5; }
.hljs-builtin-name { color: #005cc5; }
.hljs-meta { color: #6a737d; }
.hljs-meta-string { color: #032f62; }
.hljs-comment { color: #6a737d; font-style: italic; }
.hljs-code { color: #24292e; }
.hljs-addition { color: #22863a; background-color: #f0fff4; }
.hljs-deletion { color: #cb2431; background-color: #ffeef0; }
.hljs-emphasis { font-style: italic; }
.hljs-strong { font-weight: bold; }
.hljs-formula { color: #032f62; }

/* Links */
.markdown-body a {
	color: #0366d6;
	text-decoration: none;
	background-color: transparent;
}

.markdown-body a:hover {
	text-decoration: underline;
}

/* Tables */
.markdown-body table {
	border-collapse: collapse;
	width: 100%;
	margin-bottom: 16px;
}

.markdown-body table th,
.markdown-body table td {
	padding: 6px 13px;
	border: 1px solid #dfe2e5;
}

.markdown-body table tr:nth-child(2n) {
	background-color: #f6f8fa;
}

.markdown-body table tr:nth-child(2n) th {
	background-color: #f6f8fa;
}

/* Blockquotes */
.markdown-body blockquote {
	padding: 0 1em;
	color: #6a737d;
	border-left: 0.25em solid #dfe2e5;
	margin: 0 0 16px 0;
}

.markdown-body blockquote > :first-child {
	margin-top: 0;
}

.markdown-body blockquote > :last-child {
	margin-bottom: 0;
}

/* Horizontal rules */
.markdown-body hr {
	height: 0.25em;
	padding: 0;
	margin: 24px 0;
	background-color: #e1e4e8;
	border: 0;
}

/* Images */
.markdown-body img {
	max-width: 100%;
	height: auto;
	display: block;
	margin: 16px 0;
}

/* Paragraphs */
.markdown-body p {
	margin-top: 0;
	margin-bottom: 16px;
}

/* Strong and emphasis */
.markdown-body strong {
	font-weight: 600;
}

.markdown-body em {
	font-style: italic;
}

/* Strikethrough */
.markdown-body s,
.markdown-body del {
	text-decoration: line-through;
}

/* Task lists */
.markdown-body .task-list-item {
	list-style-type: none;
}

.markdown-body .task-list-item input {
	margin: 0 0.2em 0.25em -1.6em;
	vertical-align: middle;
}

.markdown-body .task-list-item+.task-list-item {
	margin-top: 3px;
}

.markdown-body .task-list-item input:disabled {
	cursor: default;
	opacity: 0.5;
}

/* Line numbers for code blocks (optional styling) */
.markdown-body pre {
	position: relative;
}

/* Dark mode support */
@media (prefers-color-scheme: dark) {
	body {
		color: #e1e4e8;
		background-color: #0d1117;
	}

	.markdown-body {
		color: #e1e4e8;
	}

	.markdown-body h1,
	.markdown-body h2,
	.markdown-body h3,
	.markdown-body h4,
	.markdown-body h5,
	.markdown-body h6 {
		color: #e1e4e8;
		border-bottom-color: #30363d;
	}

	.markdown-body code {
		background-color: rgba(110,118,129,0.4);
		color: #e1e4e8;
	}

	.markdown-body pre {
		background-color: #161b22;
		color: #e1e4e8;
	}

	.hljs {
		background: #161b22;
		color: #e1e4e8;
	}

	.hljs-string { color: #a5d6ff; }
	.hljs-number { color: #79c0ff; }
	.hljs-literal { color: #79c0ff; }
	.hljs-attr { color: #d2a8ff; }
	.hljs-attribute { color: #d2a8ff; }
	.hljs-title { color: #d2a8ff; }
	.hljs-name { color: #d2a8ff; }
	.hljs-type { color: #d2a8ff; }
	.hljs-selector-id { color: #d2a8ff; }
	.hljs-selector-class { color: #d2a8ff; }
	.hljs-selector-attr { color: #d2a8ff; }
	.hljs-selector-pseudo { color: #d2a8ff; }
	.hljs-regexp { color: #a5d6ff; }
	.hljs-link { color: #a5d6ff; }
	.hljs-symbol { color: #79c0ff; }
	.hljs-bullet { color: #79c0ff; }
	.hljs-built_in { color: #79c0ff; }
	.hljs-builtin-name { color: #79c0ff; }
	.hljs-meta { color: #8b949e; }
	.hljs-meta-string { color: #a5d6ff; }
	.hljs-comment { color: #8b949e; font-style: italic; }
	.hljs-code { color: #e1e4e8; }
	.hljs-addition { color: #3fb950; background-color: rgba(63, 185, 80, 0.15); }
	.hljs-deletion { color: #f85149; background-color: rgba(248, 81, 73, 0.15); }

	.markdown-body a {
		color: #58a6ff;
	}

	.markdown-body table th,
	.markdown-body table td {
		border-color: #30363d;
	}

	.markdown-body table tr:nth-child(2n) {
		background-color: #0d1117;
	}

	.markdown-body blockquote {
		color: #8b949e;
		border-left-color: #30363d;
	}

	.markdown-body hr {
		background-color: #21262d;
	}
}
		`;
	}

	public dispose() {
		MarkdownPreviewPanel.currentPanel = undefined;

		// Clean up our resources
		this.panel.dispose();

		while (this.disposables.length) {
			const x = this.disposables.pop();
			if (x) {
				x.dispose();
			}
		}

		if (this.fileWatcher) {
			this.fileWatcher.dispose();
		}
	}
}
