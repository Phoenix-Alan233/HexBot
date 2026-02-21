const { exec } = require('child_process');
const express = require("express");
const path = require('path');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
    const filePath = path.join(__dirname, 'ui.html');
    res.sendFile(filePath);
});

app.get('/hexBoard.js', (req, res) => {
    const filePath = path.join(__dirname, 'hexBoard.js');
    res.sendFile(filePath);
});

app.post('/ai', (req, res) => {
    const { boardhis } = req.body;
    console.log('Request:', boardhis);
    const child = exec('hexbot\\hexbot.exe', (error, stdout, stderr) => {
        if (error) {
            console.log('ERROR:', error.message);
            console.log('stdout:', JSON.stringify(stdout));
            console.log('stderr:', stderr);
            res.json({success: false, content: stdout});
            return;
        }
        console.log('SUCCESS, stdout:', JSON.stringify(stdout));
        res.json({success: true, content: stdout});
    });
    
    child.stdin.write(boardhis.join(' '));
    child.stdin.end();
});

app.listen(8080, (err) => {
    if (!err) {
        console.log("启动成功");
    }
});
