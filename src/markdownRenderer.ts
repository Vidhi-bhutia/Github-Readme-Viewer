import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';

export class MarkdownRenderer {
	private md: MarkdownIt;

	constructor() {
		this.md = new MarkdownIt({
			html: true,
			linkify: true,
			typographer: true,
			highlight: (code: string, lang: string) => {
				if (lang && hljs.getLanguage(lang)) {
					try {
						const result = hljs.highlight(code, { language: lang });
						return result.value;
					} catch (err) {
						console.error('Highlight.js error:', err);
					}
				}
				// If language not specified or not supported, use plain text
				try {
					const result = hljs.highlightAuto(code);
					return result.value;
				} catch (err) {
					return code;
				}
			}
		});

		// Configure markdown-it rules for GitHub-like rendering
		this.configureRules();
	}

	private configureRules() {
		// Enable tables
		this.md.enable(['table']);
	}

	public render(markdown: string): string {
		return this.md.render(markdown);
	}
}
