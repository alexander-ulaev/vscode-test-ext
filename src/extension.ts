// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import Stream from 'stream';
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
export function deactivate() { }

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
		webviewView.webview.onDidReceiveMessage(async (data) => {
			console.log('Received message from webview:', data);
			switch (data.type) {
				case 'alert':
					vscode.window.showInformationMessage(data.value);
					break;
				case 'executeCommand':
					await this.executeTerminalCommand(webviewView.webview);
					break;
				default:
					console.log('Unknown message type:', data.type);
			}
		});
	}

	private async executeTerminalCommand(webview: vscode.Webview) {
		// Создаем новый терминал
		const terminal = vscode.window.createTerminal({ name: "тест тест" });
		terminal.show();

		// Ждем, пока терминал будет готов и появится shell integration
		await new Promise(resolve => setTimeout(resolve, 2000));

		const command = 'echo "Hello, World" && echo "Current directory: $(pwd)" && echo "User: $(whoami)"';

		const execution = terminal.shellIntegration!.executeCommand(command)

		const stream = execution.read();

		for await (const data of stream) {
			vscode.window.showInformationMessage(`chank-${data}`)
			console.log(data);
		}

		// 	let result = '';

		// 	// Проверяем, есть ли shell integration
		// 	if (terminal.shellIntegration) {
		// 		console.log('Shell integration available, using executeCommand');

		// 		// Выполняем команду через shell integration
		// 		const execution = terminal.shellIntegration.executeCommand(command);
		// 		console.log('Command execution started:', execution);

		// 		// Ждем завершения выполнения команды
		// 		await new Promise<void>((resolve) => {
		// 			// Сначала ждем начала выполнения
		// 			const startDisposable = vscode.window.onDidStartTerminalShellExecution((event) => {
		// 				if (event.execution === execution) {
		// 					console.log('Command execution started, commandLine:', event.execution.commandLine);
		// 				}
		// 			});

		// 			const disposable = vscode.window.onDidEndTerminalShellExecution((event) => {
		// 				if (event.execution === execution) {
		// 					console.log(`Command exited with code ${event.exitCode}`);
		// 					startDisposable.dispose();

		// 					// Читаем результат из потока
		// 					(async () => {
		// 						try {
		// 							console.log('Starting to read stream from execution:', execution);
		// 							const stream = execution.read();
		// 							console.log('Stream created:', stream);

		// 							// Проверяем, есть ли данные в потоке
		// 							let hasData = false;
		// 							for await (const line of stream) {
		// 								console.log('Read line:', line);
		// 								hasData = true;
		// 								result += line + '\n';
		// 							}

		// 							console.log('Stream reading completed, hasData:', hasData, 'result length:', result.length);

		// 							// Если данных нет, попробуем получить результат другим способом
		// 							if (!hasData) {
		// 								console.log('No data in stream, trying alternative approach...');
		// 								// Попробуем прочитать еще раз с небольшой задержкой
		// 								await new Promise(resolve => setTimeout(resolve, 1000));

		// 								const stream2 = execution.read();
		// 								for await (const line of stream2) {
		// 									console.log('Read line (second attempt):', line);
		// 									result += line + '\n';
		// 								}
		// 							}

		// 							result = result.trimEnd();
		// 							if (!result) {
		// 								result = 'Команда выполнена успешно (без вывода)';
		// 							}

		// 							console.log('Final result:', result);
		// 							// Отправляем результат
		// 							this.sendResult(webview, command, result);
		// 							resolve();
		// 						} catch (streamError) {
		// 							console.log('Stream reading error:', streamError);
		// 							result = 'Ошибка чтения результата: ' + streamError;
		// 							this.sendResult(webview, command, result);
		// 							resolve();
		// 						}
		// 					})();

		// 					disposable.dispose();
		// 				}
		// 			});

		// 			// Таймаут на случай, если событие не сработает
		// 			// setTimeout(() => {
		// 			// 	disposable.dispose();
		// 			// 	if (!result) {
		// 			// 		result = 'Таймаут ожидания результата';
		// 			// 		this.sendResult(webview, command, result);
		// 			// 		resolve();
		// 			// 	}
		// 			// }, 5000);
		// 		});

		// 	} else {
		// 		console.log('Shell integration not available, using sendText fallback');
		// 		// Fallback к sendText если нет shell integration
		// 		terminal.sendText(command);
		// 		await new Promise(resolve => setTimeout(resolve, 1000));
		// 		result = 'Команда выполнена (fallback)';
		// 		this.sendResult(webview, command, result);
		// 	}

		// } catch (error) {
		// 	console.error('Error executing terminal command:', error);
		// 	vscode.window.showErrorMessage(`Ошибка выполнения команды: ${error}`);
		// }
	}


	private sendResult(webview: vscode.Webview, command: string, result: string) {
		// Отправляем результат обратно в веб-интерфейс
		webview.postMessage({
			type: 'commandResult',
			value: result,
			command: command
		});

		// Показываем уведомление
		vscode.window.showInformationMessage(`Команда выполнена: ${command} → ${result}`);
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
        <button onclick="executeCommand()" style="background: #007acc; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; font-size: 12px;">
            жмяк! 🎉
        </button>
        <div id="result" style="margin-top: 15px; padding: 10px; background: #f0f0f0; border-radius: 4px; display: none;">
            <div style="font-weight: bold; color: #007acc;">Результат выполнения команды:</div>
            <div id="commandText" style="margin: 5px 0; font-family: monospace; color: #333;"></div>
            <div id="resultText" style="font-family: monospace; color: #28a745;"></div>
        </div>
    </div>
    <script>
        const vscode = acquireVsCodeApi();
        let counter = 0;
        
        function executeCommand() {
            console.log('Button clicked!');
            counter++;
            const counterElement = document.getElementById('counter');
            if (counterElement) {
                counterElement.textContent = counter;
                console.log('Counter updated to:', counter);
            }
            
            // Отправляем сообщение для выполнения команды в терминале
            vscode.postMessage({
                type: 'executeCommand'
            });
            
            console.log('Command execution message sent to extension');
        }
        
        // Обработчик сообщений от расширения
        window.addEventListener('message', event => {
            const message = event.data;
            switch (message.type) {
                case 'commandResult':
                    showCommandResult(message.command, message.value);
                    break;
            }
        });
        
        function showCommandResult(command, result) {
            const resultDiv = document.getElementById('result');
            const commandText = document.getElementById('commandText');
            const resultText = document.getElementById('resultText');
            
            if (resultDiv && commandText && resultText) {
                commandText.textContent = 'Команда: ' + command;
                resultText.textContent = 'Результат: ' + result;
                resultDiv.style.display = 'block';
            }
        }
        
        // Test if script is loaded
        console.log('Script loaded successfully');
    </script>
</body>
</html>`;
	}
}
