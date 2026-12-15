const { execFile } = require('child_process');
const os = require('os');

const platform = os.platform();

function runCommand(command, args) {
    return new Promise((resolve, reject) => {
        execFile(command, args, { timeout: 30000 }, (error, stdout, stderr) => {
            if (error) {
                return reject(new Error(stderr || stdout || error.message));
            }

            resolve(stdout.trim());
        });
    });
}

async function manageService(serviceName, action) {

    if (!/^[a-zA-Z0-9_.@-]+$/.test(serviceName)) {
        throw new Error('Invalid service name');
    }

    if (!['Query', 'Start', 'Stop'].includes(action)) {
        throw new Error('Invalid action');
    }

    // WINDOWS
    if (platform === 'win32') {

        const commands = {
            Query: ['query', serviceName],
            Start: ['start', serviceName],
            Stop: ['stop', serviceName]
        };

        const output = await runCommand(
            'sc.exe',
            commands[action]
        );

        return {
            platform: 'Windows',
            output
        };
    }

    // LINUX
    if (platform === 'linux') {

        const commands = {
            Query: ['is-active', serviceName],
            Start: ['start', serviceName],
            Stop: ['stop', serviceName]
        };

        const output = await runCommand(
            'systemctl',
            commands[action]
        );

        return {
            platform: 'Linux',
            output
        };
    }

    // MACOS
    if (platform === 'darwin') {

        if (action === 'Query') {
            const output = await runCommand(
                'launchctl',
                ['print', `system/${serviceName}`]
            );

            return { platform: 'macOS', output };
        }

        if (action === 'Start') {
            const output = await runCommand(
                'launchctl',
                ['kickstart', `system/${serviceName}`]
            );

            return { platform: 'macOS', output };
        }

        if (action === 'Stop') {
            const output = await runCommand(
                'launchctl',
                ['kill', 'SIGTERM', `system/${serviceName}`]
            );

            return { platform: 'macOS', output };
        }
    }

    throw new Error('Unsupported operating system');
}

module.exports = { manageService };