// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "jb-ext" is now active!');

	// The command has been defined in the package.json file
	// Now provide the implementation of the command with registerCommand
	// The commandId parameter must match the command field in package.json
	const disposable = vscode.commands.registerCommand('jb-ext.helloWorld', () => {
		// The code you place here will be executed every time your command is executed
		// Display a message box to the user
		vscode.window.showInformationMessage('Hello World from jb-ext!');
	});

	context.subscriptions.push(disposable);

	// Register the webview provider for the Hello World panel
	const helloWorldProvider = new HelloWorldPanelProvider(context.extensionUri);
	context.subscriptions.push(
		vscode.window.registerWebviewViewProvider('jb-ext.helloWorldView', helloWorldProvider)
	);
}

// This method is called when your extension is deactivated
export function deactivate() {}

class HelloWorldPanelProvider implements vscode.WebviewViewProvider {
	public static readonly viewType = 'jb-ext.helloWorldView';

	constructor(
		private readonly _extensionUri: vscode.Uri,
	) { }

	public resolveWebviewView(
		webviewView: vscode.WebviewView,
		context: vscode.WebviewViewResolveContext,
		_token: vscode.CancellationToken,
	) {
		webviewView.webview.options = {
			// Allow scripts in the webview
			enableScripts: true,
			localResourceRoots: [
				this._extensionUri
			]
		};

		webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

		// Handle messages from the webview
		webviewView.webview.onDidReceiveMessage(data => {
			console.log('Received message from webview:', data);
			switch (data.type) {
				case 'alert':
					vscode.window.showInformationMessage(data.value);
					break;
				default:
					console.log('Unknown message type:', data.type);
			}
		});
	}

	private _getHtmlForWebview(webview: vscode.Webview) {
		return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src ${webview.cspSource} 'unsafe-inline';">
    <title>Hello World</title>
</head>
<body>
    <div style="padding: 20px; text-align: center; font-family: Arial, sans-serif;">
        <div style="font-size: 48px; margin-bottom: 20px;">😊</div>
        <h1 style="color: #007acc; margin-bottom: 10px; font-size: 24px;">Hello World!</h1>
        <p style="color: #666; font-size: 14px; margin-bottom: 20px;">Welcome to jb-ext extension!</p>
        <div style="margin-bottom: 15px;">
            <span style="color: #007acc; font-weight: bold; font-size: 18px;">Счетчик: </span>
            <span id="counter" style="color: #007acc; font-weight: bold; font-size: 18px;">0</span>
        </div>
        <button onclick="sayHello()" style="background: #007acc; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; font-size: 12px;">
            жмяк! 🎉
        </button>
    </div>
    <script>
        const vscode = acquireVsCodeApi();
        let counter = 0;
        
        function sayHello() {
            console.log('Button clicked!');
            counter++;
            const counterElement = document.getElementById('counter');
            if (counterElement) {
                counterElement.textContent = counter;
                console.log('Counter updated to:', counter);
            }
            
            vscode.postMessage({
                type: 'alert',
                value: 'Привет мир! 🎈 (Нажатий: ' + counter + ')'
            });
            console.log('Message sent to extension');
        }
        
        // Test if script is loaded
        console.log('Script loaded successfully');
    </script>
</body>
</html>`;
	}
}
