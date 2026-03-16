// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import { MarkdownPreviewPanel } from './markdownPreviewPanel';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	console.log('README Live Preview extension is now active!');

	// Command to open preview in the current column
	const openPreviewCommand = vscode.commands.registerCommand(
		'readme-live-preview.openPreview',
		(uri?: vscode.Uri) => {
			if (!uri) {
				// If no URI is provided, try to get the active editor's document
				const activeEditor = vscode.window.activeTextEditor;
				if (!activeEditor || activeEditor.document.languageId !== 'markdown') {
					vscode.window.showErrorMessage('Please open a Markdown file first');
					return;
				}
				uri = activeEditor.document.uri;
			}

			// Check if file is a markdown file
			if (!uri.fsPath.endsWith('.md')) {
				vscode.window.showErrorMessage('This extension only works with Markdown files (.md)');
				return;
			}

			MarkdownPreviewPanel.createOrShow(context.extensionUri, uri.fsPath);
		}
	);

	// Command to open preview to the side
	const openPreviewSideCommand = vscode.commands.registerCommand(
		'readme-live-preview.openPreviewSide',
		(uri?: vscode.Uri) => {
			if (!uri) {
				// If no URI is provided, try to get the active editor's document
				const activeEditor = vscode.window.activeTextEditor;
				if (!activeEditor || activeEditor.document.languageId !== 'markdown') {
					vscode.window.showErrorMessage('Please open a Markdown file first');
					return;
				}
				uri = activeEditor.document.uri;
			}

			// Check if file is a markdown file
			if (!uri.fsPath.endsWith('.md')) {
				vscode.window.showErrorMessage('This extension only works with Markdown files (.md)');
				return;
			}

			MarkdownPreviewPanel.createInSide(context.extensionUri, uri.fsPath);
		}
	);

	context.subscriptions.push(openPreviewCommand);
	context.subscriptions.push(openPreviewSideCommand);

	console.log('Commands registered successfully');
}

// This method is called when your extension is deactivated
export function deactivate() {
	console.log('README Live Preview extension deactivated');
}
