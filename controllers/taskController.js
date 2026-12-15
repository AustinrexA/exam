const { execFile } = require('child_process');
const os = require('os');

// In-memory task history: entries are lost when the Render instance restarts/redeploys.
const recentTasks = [];
let nextTaskId = 1;
const MAX_TASKS = 100;

function recordTask(serverName, action, email = '') {
    const task = {
        id: nextTaskId++,
        server_name: serverName,
        action,
        email,
        created_at: new Date().toISOString()
    };
    recentTasks.unshift(task);
    if (recentTasks.length > MAX_TASKS) recentTasks.pop();
    return task.id;
}

exports.executeAction = async (req, res) => {
    const { serverName, action, email } = req.body || {};
    if (!serverName || !action) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    const taskId = recordTask(String(serverName), String(action), String(email || ''));
    return res.status(200).json({
        success: true,
        message: 'Action recorded successfully (in-memory only).',
        taskId
    });
};

exports.getTasks = async (req, res) => {
    return res.status(200).json({ success: true, tasks: recentTasks.slice(0, 10) });
};

function runSc(target, args, callback) {
    execFile('sc.exe', [...(target ? [`\\\\${target}`] : []), ...args],
        { timeout: 30000, windowsHide: true }, callback);
}

exports.manageService = async (req, res) => {
    const { desktopName, serviceName, action } = req.body || {};
    if (!serviceName || !action) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    if (!['Start', 'Stop', 'Query'].includes(action)) {
        return res.status(400).json({ success: false, message: 'Invalid action' });
    }

    // Render web services run on Linux containers, not on the user's Windows machine.
    // Do not attempt to control Render's own system services or pretend a remote Windows
    // service operation succeeded. A separate authenticated Windows agent is required.
    if (os.platform() !== 'win32') {
        return res.status(501).json({
            success: false,
            message: 'Windows service control is not available from the hosted Render server. Connect a separate Windows agent to manage services on your computer.'
        });
    }

    const target = desktopName && desktopName.trim() !== '.' ? desktopName.trim() : '';
    const queryArgs = ['query', serviceName];
    runSc(target, queryArgs, (queryError, queryOutput, queryStderr) => {
        const output = queryOutput || queryStderr || '';
        let status = 'Unknown';
        if (output.includes('RUNNING')) status = 'Running';
        else if (output.includes('STOPPED')) status = 'Stopped';
        else if (output.includes('START_PENDING')) status = 'Running';
        else if (output.includes('STOP_PENDING')) status = 'Stopped';

        if (action === 'Query') {
            const taskId = recordTask(serviceName, 'Query Service', desktopName || 'local');
            return res.status(queryError ? 500 : 200).json({
                success: !queryError,
                message: queryError ? output || queryError.message : 'Service status queried successfully.',
                status,
                taskId
            });
        }

        const verb = action === 'Start' ? 'start' : 'stop';
        runSc(target, [verb, serviceName], (error, stdout, stderr) => {
            const taskId = recordTask(serviceName, `${action} Service`, desktopName || 'local');
            if (error) {
                return res.status(500).json({
                    success: false,
                    message: (stdout || stderr || error.message).slice(0, 600),
                    status,
                    taskId
                });
            }
            return res.status(200).json({
                success: true,
                message: `Service ${action === 'Start' ? 'started' : 'stopped'} successfully.`,
                status,
                taskId
            });
        });
    });
};
