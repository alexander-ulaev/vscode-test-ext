# jb-ext

A simple VS Code extension that provides a "Hello World" command.

## Features

This extension adds a simple command that displays a "Hello World" message when executed.

### Commands

- `jb-ext.helloWorld` - Displays a "Hello World from jb-ext!" message

## Usage

1. Open the Command Palette (`Ctrl+Shift+P` or `Cmd+Shift+P` on macOS)
2. Type "Hello World" and select the "jb-ext: Hello World" command
3. A notification will appear with the message "Hello World from jb-ext!"

## Requirements

- VS Code version 1.102.0 or higher

## Extension Settings

This extension does not contribute any settings.

## Known Issues

None at the moment.

## Release Notes

### 0.0.1

- Initial release
- Added Hello World command

---

## Development

### Building

To build the extension:

```bash
npm run compile
```

### Packaging

To create a VSIX package:

```bash
npm run vsix
```

### Testing

To run tests:

```bash
npm test
```

## Contributing

This is a simple extension for demonstration purposes.

## License

This extension is provided as-is for educational purposes.
