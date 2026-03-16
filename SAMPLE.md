# GitHub Readme Viewer - Sample Markdown

Welcome to the **GitHub Readme Viewer** extension! This sample markdown file demonstrates all the features and styling supported by the extension.

## 📌 Introduction

This extension allows you to view markdown files with GitHub-style formatting and syntax highlighting directly in VS Code. The preview dynamically updates whenever you save changes to the markdown file.

## Table of Contents

1. [Text Formatting](#text-formatting)
2. [Code Blocks](#code-blocks)
3. [Lists](#lists)
4. [Tables](#tables)
5. [Quotes](#quotes)
6. [Links and Images](#links-and-images)

---

## Text Formatting

### Basic Formatting

This text demonstrates **bold text**, which is created using `**text**` or `__text__`.

This text demonstrates *italic text*, which is created using `*text*` or `_text_`.

You can also combine them: ***bold and italic text*** using `***text***`.

For strikethrough text, use `~~text~~` like this: ~~this text is no longer accurate~~.

### Heading Levels

# H1 - Largest Heading
## H2 - Second Level
### H3 - Third Level
#### H4 - Fourth Level
##### H5 - Fifth Level
###### H6 - Smallest Heading

---

## Code Blocks

### Inline Code

Use backticks for inline code: `const variable = "Hello, World!"`.

### JavaScript Example

```javascript
// This is a JavaScript code block
function greetUser(name) {
  console.log(`Hello, ${name}!`);
  return `Greeting sent to ${name}`;
}

// Call the function
greetUser("GitHub Readme Viewer");
```

### Python Example

```python
# This is a Python code block
def fibonacci(n):
    """Generate Fibonacci sequence up to n numbers"""
    a, b = 0, 1
    count = 0
    while count < n:
        print(a, end=' ')
        a, b = b, a + b
        count += 1
    print()

fibonacci(10)
```

### HTML/CSS Example

```html
<!DOCTYPE html>
<html>
<head>
    <title>Sample Page</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f5f5f5;
        }
    </style>
</head>
<body>
    <h1>Welcome!</h1>
    <p>This is a sample HTML page.</p>
</body>
</html>
```

### Bash/Shell Example

```bash
#!/bin/bash
# This is a bash script

echo "Current directory: $(pwd)"
echo "Files in current directory:"
ls -la

# Create a new directory
mkdir -p my_project
cd my_project
```

---

## Lists

### Unordered List

- First item in the list
- Second item with **bold text**
- Third item with a code block:
  - Nested item 1
  - Nested item 2
    - Deeply nested item
- Fourth item

### Ordered List

1. First step of the process
2. Second step with **important** information
3. Third step with nested items:
   1. Sub-step A
   2. Sub-step B
4. Fourth step
5. Fifth step

### Task List

- [x] Completed task
- [x] Another completed task
- [ ] Incomplete task
- [ ] Another task to do

---

## Tables

### Feature Comparison Table

| Feature | Free | Pro | Enterprise |
|---------|------|-----|------------|
| Markdown Preview | ✅ | ✅ | ✅ |
| Syntax Highlighting | ✅ | ✅ | ✅ |
| Dark Mode | ❌ | ✅ | ✅ |
| Live Updates | ❌ | ✅ | ✅ |
| Priority Support | ❌ | ❌ | ✅ |

### Language Support

| Language | Supported | Highlighting |
|----------|-----------|--------------|
| JavaScript | Yes | Full |
| Python | Yes | Full |
| Java | Yes | Full |
| TypeScript | Yes | Full |
| Go | Yes | Full |
| Rust | Yes | Full |

---

## Quotes

### Block Quote

> This is a block quote. It's useful for highlighting important information or citations.
> 
> You can have multiple paragraphs in a block quote.

### Nested Quote

> This is an outer quote
> > This is a nested quote inside the outer quote
> > > Even more nested

---

## Links and Images

### Text Links

- [Visit GitHub](https://github.com)
- [VS Code Documentation](https://code.visualstudio.com/docs)
- [Markdown Guide](https://www.markdownguide.org)

### Reference-style Links

[Link with reference][1]
[Another link][2]

[1]: https://github.com
[2]: https://code.visualstudio.com

---

## Horizontal Rule

A horizontal rule can separate sections:

---

## Special Features

### Emoji Support 🎉

You can include emoji in your markdown:
- 🎨 Colors and styling
- 💡 Ideas and solutions
- ✅ Completed tasks
- 📝 Notes and documentation
- 🚀 Launch and deployment
- 🐛 Bugs and fixes

### HTML Support

<div style="background-color: #f0f0f0; padding: 10px; border-radius: 5px;">
  <p>This is raw HTML embedded in markdown. The extension can render it!</p>
</div>

---

## Footer

This sample file demonstrates the capabilities of the GitHub Readme Viewer extension. Try editing and saving this file to see the live preview update in real-time!

**Last Updated:** March 2026
**Version:** 1.0.0
