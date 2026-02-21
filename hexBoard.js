const rows = 11;
const cols = 11;

const canvas = document.getElementById('hexCanvas');
const container = document.getElementById('opContainer');

const GameButton = document.getElementById("game")
const GameContainer = document.getElementById("game_container")
const HistoryButton = document.getElementById("history")
const HistoryContainer = document.getElementById("history_container")
const SettingButton = document.getElementById("setting")
const SettingContainer = document.getElementById("setting_container")

const ctx = canvas.getContext('2d');

let hexRadius;
let hexWidth;
let hexHeight;
let dx;
let dy;
let width;
let height;

let showpos = false;
let rotatedegree = 0;
let scalevalue = 100;

function getName(row, col) {
    return String.fromCharCode(97 + col) + (row + 1)
}
function getPos(s) {
    return [parseInt(s.substr(1))-1, s.charCodeAt(0)-97];
}
function getHexOriCenter(row, col) {
    return [col * hexWidth + row * hexWidth / 2, row * hexHeight];
}
function getHexCenter(row, col) {
    pos = getHexOriCenter(row, col)
    return [pos[0] + dx, pos[1] + dy];
}
function getHexPoint(x, y, i, r = hexRadius) {
    pos = getHexCenter(x, y);
    const angle = (Math.PI / 3) * i + Math.PI / 6;
    const xPoint = pos[0] + r * Math.cos(angle);
    const yPoint = pos[1] + r * Math.sin(angle);
    return [xPoint, yPoint];
}
function getreal(pos) {
    x = pos[0], y = pos[1]
    rotatehudu = rotatedegree / 180 * Math.PI;
    return [x * Math.cos(rotatehudu) + y * Math.sin(rotatehudu) + width / 2,
        y * Math.cos(rotatehudu) -  x * Math.sin(rotatehudu) + height / 2
    ]
}
const dxy = [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0]]
class Board{
    constructor() {
        this.now_player = 1;
        this.state = []
        this.visit = []
        this.step = 0;
        this.laststep = null;
        this.laststepname = "first";
        this.winner = 0;
        for(let i = 0; i < rows; i++) {
            this.state[i] = []
            this.visit[i] = []
            for(let j = 0; j < cols; j++) {
                this.state[i][j] = 0
                this.visit[i][j] = 0
            }
        }
    }
    

    act (x, y) {
        this.step += 1
        if(this.step == 2 && this.state[x][y]) {
            this.state[x][y] = 0
            this.visit[x][y] = 0
            this.state[y][x] = 2
            this.updatepos(y, x)
            this.laststep = [y, x]
            this.laststepname = "change";
        } else {
            this.state[x][y] = this.now_player;
            this.updatepos(x, y)
            this.laststep = [x, y]
            this.laststepname = getName(x, y);
        }
        if (this.now_player == 1) {
            this.now_player = 2;
        } else {
            this.now_player = 1;
        }
    }

    updatepos(x, y) {
        if(this.visit[x][y]) {
            return;
        }
        let ok = false
        if (this.state[x][y] == 1 && x == 0) {
            ok = true
        }
        if (this.state[x][y] == 2 && y == 0) {
            ok = true
            
        }
        for(let i = 0; i < dxy.length; i++) {
            const xx = x + dxy[i][0], yy = y + dxy[i][1];
            if(0 <= xx && xx < rows && 0 <= yy && yy< cols) {
                if(this.state[x][y] == this.state[xx][yy] && this.visit[xx][yy]) {
                    ok = true;
                }  
            }
        }
        if(ok) {
            if(this.state[x][y] == 1 && x == rows- 1){
                this.winner = 1;
            } else if(this.state[x][y] == 2 && y == cols- 1) {
                this.winner = 2;
            }
            this.visit[x][y] = this.state[x][y]
            for(let i = 0; i < dxy.length; i++) {
                const xx = x + dxy[i][0], yy = y + dxy[i][1];
                if(0 <= xx && xx < rows && 0 <= yy && yy< cols) {
                    if(this.state[x][y] == this.state[xx][yy]) {
                        this.updatepos(xx, yy);
                    }
                }
            }
        }
    }

    getAct() {
        if(this.winner != 0) {
            return {}
        }
        let ok = {}
        if(this.step == 1) {
            for(let i = 0; i < rows; i++) {
                for(let j = 0; j < cols; j++) {
                    ok[[i, j]] = true;
                }
            }
        } else {
            for(let i = 0; i < rows; i++) {
                for(let j = 0; j < cols; j++) 
                    if(this.state[i][j] === 0){
                        ok[[i, j]] = true;
                    }
            }
        }
        return ok;
    }
}

let board = new Board()
let nowindex = 0
let his = [board.laststepname]
let spans = []
let aigame = false;

function drawHexBoard() {
    if (window.innerWidth >= window.innerHeight * 1.3 && window.innerWidth >= 500) {
        container.style.position = "fixed";
        container.style.display = ""
        document.body.style.overflow = "hidden"
        width = Math.floor(0.7 * window.innerWidth)
        height = window.innerHeight
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";
        container.style.width = (window.innerWidth - width) + "px"
        container.style.height = height + "px";
        canvas.width = width;
        canvas.height = height;
    } else {
        container.style.position = "";
        container.style.display = "block"
        document.body.style.overflow = "scroll"
        width =  window.innerWidth - 10
        height = window.innerHeight
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";
        container.style.width = width + "px"
        container.style.removeProperty("height")
        canvas.width = width;
        canvas.height = height;
    }
    document.getElementById("rotatedegree").textContent = rotatedegree;
    document.getElementById("scalevalue").textContent = scalevalue;
    // (cols + 1 / 2 rows - 1 / 2 ) * Math.sqrt(3) * hexRadius <= canvas.width
    // (rows + 1/2) * 1.5 * hexRadius <= canvas.height
    // hexRadius = Math.min(canvas.width * 0.9 / ((cols + 1 / 2 * rows - 1 / 2 ) * Math.sqrt(3)),
    //    canvas.height * 0.9 / ((rows + 1 / 2) * 1.5));
    hexRadius = 1
    hexWidth = Math.sqrt(3) * hexRadius;
    hexHeight = 1.5 * hexRadius;
    posa = getreal(getHexOriCenter(0, 0))
    posb = getreal(getHexOriCenter(rows - 1, cols - 1))
    posc = getreal(getHexOriCenter(rows - 1, 0))
    posd = getreal(getHexOriCenter(0, cols - 1))
    hexRadius = Math.min(width / (Math.abs(posa[0] - posb[0]) + 3), width / (Math.abs(posc[0] - posd[0]) + 3),
                height / (Math.abs(posa[1] - posb[1]) + 3), height / (Math.abs(posc[1] - posd[1]) + 3)) * scalevalue / 100;
    hexWidth = Math.sqrt(3) * hexRadius;
    hexHeight = 1.5 * hexRadius;
    dx = - getHexOriCenter((rows - 1) / 2, (cols - 1) / 2)[0];
    dy = - getHexOriCenter((rows - 1) / 2, (cols - 1) / 2)[1];

    for(let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            if(board.state[row][col] != 0){
                ctx.beginPath();
                for (let i = 0; i < 6; i++) {
                    pos = getreal(getHexPoint(row, col, i));
                    if(i === 0) {
                        ctx.moveTo(pos[0], pos[1]);
                    } else {
                        ctx.lineTo(pos[0], pos[1]);
                    }
                }
                ctx.closePath();
                    
                ctx.fillStyle = board.state[row][col] === 1 ? "#dd0000" : "#0000dd";
                ctx.fill();
            } else if (showpos){
                ctx.font = Math.floor(hexRadius * 0.5) + 'px 微软雅黑';
                pos = getreal(getHexCenter(row, col))
                ctx.fillStyle = '#cccccc';
                ctx.textAlign = 'center'; 
                ctx.textBaseline = 'middle';
                ctx.fillText(getName(row, col), pos[0], pos[1]);
                    
            }
        }
    }

    if(board.laststep) {
        ctx.beginPath();
        let row = board.laststep[0];
        let col = board.laststep[1];
        
        for (let i = 0; i < 6; i++) {
            pos = getreal(getHexPoint(row, col, i, r = hexRadius / 4));
            if(i === 0) {
                ctx.moveTo(pos[0], pos[1]);
            } else {
                ctx.lineTo(pos[0], pos[1]);
            }
        }
        ctx.closePath();
                
        ctx.fillStyle = board.now_player === 1 ? "#a3a3ff" : "#ffa3a3";
        ctx.fill();
    }


    ctx.beginPath();
    ctx.lineWidth = Math.max(1, 0.2 * hexHeight);
    ctx.strokeStyle = board.now_player === 1 ? "#dd0000" : "#ffb3b3";
        
    for(let i = 0; i < cols; i++) {
        pos = getHexPoint(0, i, 3)
        if (i == 0) {
            pos[0] -= 0.12 * Math.sqrt(3) * hexRadius;
            pos[1] -= 0.1 * hexHeight - 0.12 * hexRadius;
            pos = getreal(pos)
            ctx.moveTo(pos[0], pos[1])
        } else {
            pos[1] -= 0.1 * hexHeight
            pos = getreal(pos);
            ctx.lineTo(pos[0], pos[1])
        }
        pos = getHexPoint(0, i, 4)
        if (i == cols - 1) {
            pos[0] = pos[0] + 0.05 * Math.sqrt(3) * hexRadius;
            pos[1] = pos[1] - 0.05 * hexRadius;
        }
        pos[1] -= 0.1 * hexHeight;
        pos = getreal(pos);
        ctx.lineTo(pos[0], pos[1])
    }
    pos = getHexPoint(rows - 1, 0, 2)
    pos[0] -= 0.12 * Math.sqrt(3) * hexRadius;
    pos[1] -= 0.12 * hexRadius;
    pos[1] += 0.1 * hexHeight;
    pos = getreal(pos);
    ctx.moveTo(pos[0], pos[1])
    for(let i = 0; i < cols; i++) {
        pos = getHexPoint(rows - 1, i, 1)
        pos[1] += 0.1 * hexHeight;
        pos = getreal(pos);
        ctx.lineTo(pos[0], pos[1])
        pos = getHexPoint(rows - 1, i, 0)
        if (i == cols - 1) {
            pos[0] = pos[0] + 0.12 * Math.sqrt(3) * hexRadius;
            pos[1] = pos[1] - 0.12 * hexRadius;
        }
        pos[1] += 0.1 * hexHeight;
        pos = getreal(pos);
        ctx.lineTo(pos[0], pos[1])
    }
    ctx.stroke();
    
    
    ctx.beginPath();
    ctx.lineWidth = Math.max(1, 0.2 * hexHeight);
    ctx.strokeStyle = board.now_player === 2 ? "#0000dd" : "#b3b3ff";
        
    for(let i = 0; i < rows; i++) {
        pos = getHexPoint(i, 0, 3)
        pos[0] -= 0.1 * hexHeight / 2 * Math.sqrt(3)
        if (i == 0) {
            pos[1] -= 0.1 * hexHeight / 2;
            pos = getreal(pos);
            ctx.moveTo(pos[0], pos[1])
        } else {
            pos[1] += 0.1 * hexHeight / 2;
            pos = getreal(pos);
            ctx.lineTo(pos[0], pos[1])
        }
        pos = getHexPoint(i, 0, 2)
        if (i == rows - 1) {
            pos[1] += 0.05 * hexHeight / 2;
        }
        pos[0] -= 0.1 * hexHeight / 2 * Math.sqrt(3)
        pos[1] += 0.1 * hexHeight / 2;
        pos = getreal(pos)
        ctx.lineTo(pos[0], pos[1])
    }

    
    pos = getHexPoint(0, cols - 1, 4)
    pos[0] -= 0.06 * Math.sqrt(3) * hexRadius;
    pos[1] -= 0.06 * hexRadius;
    pos[0] += 0.1 * hexHeight / 2 * Math.sqrt(3)
    pos[1] -= 0.1 * hexHeight / 2
    pos = getreal(pos);
    ctx.moveTo(pos[0],  pos[1] )
    for(let i = 0; i < rows; i++) {
        pos = getHexPoint(i, cols - 1, 5)
        pos[0] += 0.1 * hexHeight / 2 * Math.sqrt(3);
        pos[1] -= 0.1 * hexHeight / 2
        pos = getreal(pos)
        ctx.lineTo(pos[0], pos[1])
        pos = getHexPoint(i, cols - 1, 6)
        if (i == rows - 1) {
            pos[1] += 0.15 * hexRadius;
        }
        pos[0] += 0.1 * hexHeight / 2 * Math.sqrt(3)
        pos[1] -= 0.1 * hexHeight / 2
        pos = getreal(pos)
        ctx.lineTo(pos[0], pos[1])
    }
    ctx.stroke();

    ctx.lineWidth = Math.max(1, 0.06 * hexHeight);
    ctx.strokeStyle = "#cccccc"
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                pos = getreal(getHexPoint(row, col, i));
                if (i === 0) {
                    ctx.moveTo(pos[0], pos[1]);
                } else {
                    ctx.lineTo(pos[0], pos[1]);
                }
            }
            ctx.closePath();
            ctx.stroke();
        }
    }
}

const history_act = document.getElementById("history_act");

function makeHistory() {
    history_act.innerHTML = ""
    his.forEach((item, index) => {
        const span = document.createElement('span');
        span.textContent = item
        if(index > 0 && index % 2 == 0) {
            span.style.color = "blue";
        } else if(index % 2 == 1){
            span.style.color = "red";
        }
        span.onclick = () => {
            console.log(index) 
            moveToIndex(index)
        }
        spans[index] = span
        history_act.appendChild(span);
        const span2 = document.createElement('span');
        if(index != his.length - 1 || board.winner == 0) {
            span2.textContent = ", "
        } else {
            span2.textContent = "(end)"
        }
        
        history_act.appendChild(span2);
    });
    spans[nowindex].style["text-decoration"] = "underline";
}


function down(pos) {
    let row = pos[0], col = pos[1]
    console.log(row, col);
    if (board.getAct()[[row, col]]) {
        board.act(row, col);
        nowindex = nowindex + 1
        his[nowindex] = board.laststepname
        his.splice(nowindex + 1)
        drawHexBoard();
        makeHistory();
        if(board.winner) {
            new Noty({
                text: '玩家 '+board.winner+" 获胜",
                type: 'info',
                timeout: 3000,
                layout: 'bottomRight',
                queue: false
            }).show();
        }
        return true;
    } else {
        new Noty({
            text: '不合法的操作',
            type: 'error',
            timeout: 3000,
            layout: 'bottomRight',
            queue: false
        }).show(); 
        return false;
    }
}

canvas.onclick = board_click;
function board_click (event)  {
    // 获取点击位置相对于 Canvas 的坐标
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    for(let row = 0; row < rows; row++) {
        for(let col = 0; col < cols; col++) {
            let inThis = true;
            for (let i = 0; i < 6; i++) {
                let pos1 = getreal(getHexPoint(row, col, i));
                let pos2 = getreal(getHexPoint(row, col, i + 1));
                if ((pos1[0] - pos2[0]) * (y - pos1[1]) - (pos1[1] - pos2[1]) * (x - pos1[0]) > 0) {
                    inThis = false;
                    break;
                }    
            }
            if(inThis) {
                if(down([row, col]) && aigame && board.winner == 0) {
                    ai_think();
                }
                return;
            }
        }
    }
    console.log("gg")
}
function board_click_disable(event) {
    new Noty({
        text: 'AI 正在思考',
        type: 'info',
        timeout: 3000,
        layout: 'bottomRight',
        queue: false
    }).show();
}


GameButton.onclick = () => {
    GameButton.classList.add("active")
    GameContainer.style.display = "block"
    HistoryButton.classList.remove("active")
    HistoryContainer.style.display = "none"
    SettingButton.classList.remove("active")
    SettingContainer.style.display = "none"
}
HistoryButton.onclick = toHis

function toHis (){
    GameButton.classList.remove("active")
    GameContainer.style.display = "none"
    HistoryButton.classList.add("active")
    HistoryContainer.style.display = "block"
    SettingButton.classList.remove("active")
    SettingContainer.style.display = "none"
}
SettingButton.onclick = () => {
    GameButton.classList.remove("active")
    GameContainer.style.display = "none"
    HistoryButton.classList.remove("active")
    HistoryContainer.style.display = "none"
    SettingButton.classList.add("active")
    SettingContainer.style.display = "block"
}

function start_new(){
    aigame = false;
    document.getElementById("gamemode").innerText = "人类对弈";
    board = new Board()
    his = [board.laststepname]
    nowindex = 0
    new Noty({
        text: '已清空棋盘',
        type: 'info',
        timeout: 3000,
        layout: 'bottomRight',
        queue: false
    }).show();
    drawHexBoard()
    makeHistory()
}


function moveToIndex(index){
    aigame = false;
    document.getElementById("gamemode").innerText = "人类对弈";
    console.log(nowindex)
    spans[nowindex].style["text-decoration"] = "";
    nowindex = index;
    spans[nowindex].style["text-decoration"] = "underline";
    board = new Board()
    for(let i = 1; i <= nowindex; i++) {
        if (his[i] == "change") {
            board.act(board.laststep[0], board.laststep[1])
        } else {
            pos = getPos(his[i])
            board.act(pos[0], pos[1])
        }
    }
    drawHexBoard()
}


function export_game() {
    str = his.join(",")
    document.getElementById("game_str").value = str
    navigator.clipboard.writeText(str)
        .then(() => {
            new Noty({
                text: '棋谱已复制到剪切板',
                type: 'success',
                timeout: 3000,
                layout: 'bottomRight',
                queue: false
            }).show();
        })
        .catch(err => {
            new Noty({
                text: '导出失败',
                type: 'error',
                timeout: 3000,
                layout: 'bottomRight',
                queue: false
            }).show();
        });
}

function import_game() {
    str = document.getElementById("game_str").value
    acts = str.split(',')
    if(acts.length == 0 || acts[0]!="first"){
        new Noty({
            text: '非法棋谱',
            type: 'error',
            timeout: 3000,
            layout: 'bottomRight',
            queue: false
        }).show();
        return;
    }
    let b = new Board()
    let newhis = ["first"]
    for(let i = 1; i < acts.length; i++) {
        let pos
        if(i==2 && acts[i]=="change") {
            pos = b.laststep;
        }else {
            try {
                pos = getPos(acts[i])
            }catch(e) {
                new Noty({
                    text: '非法棋谱',
                    type: 'error',
                    timeout: 3000,
                    layout: 'bottomRight',
                    queue: false
                }).show();
                return;
            }
        }
        if(!b.getAct()[pos]) {
            new Noty({
                text: '非法棋谱',
                type: 'error',
                timeout: 3000,
                layout: 'bottomRight',
                queue: false
            }).show();
            return;
        }
        b.act(pos[0], pos[1])
        newhis[newhis.length] = b.laststepname;
    }
    board = b
    his = newhis
    nowindex = his.length - 1
    drawHexBoard()
    makeHistory()

    toHis();

    new Noty({
        text: '导入成功',
        type: 'success',
        timeout: 3000,
        layout: 'bottomRight',
        queue: false
    }).show();
}

const aiButton = document.getElementById("aithink");

async function ai_think(){
    his.splice(nowindex + 1)
    canvas.onclick = board_click_disable;
    aiButton.disabled = true;
    new Noty({
        text: "已向 ai 发起请求",
        type: 'info',
        timeout: 3000,
        layout: 'bottomRight',
        queue: false
    }).show();

    await fetch('ai', {
        method: 'POST',
        headers: {
        'Content-Type': 'application/json',
        },
        body: JSON.stringify({ boardhis: his})
    }).then(response => {
        if (!response.ok) {
            throw new Error('请求失败');
        }
        return response.json();
    })
    .then(data => {
        if(data.success) {
            new Noty({
                text: "ai 思考结束 " + data.content,
                type: 'info',
                timeout: 3000,
                layout: 'bottomRight',
                queue: false
            }).show();
            try {
                let pos = getPos(data.content.trim());
                down(pos);
            } catch(e) {
                new Noty({
                    text: "落子失败 " + data.content,
                    type: 'error',
                    timeout: 3000,
                    layout: 'bottomRight',
                    queue: false
                }).show();
            }
        } else{
            new Noty({
                text: "错误 " + data.content,
                type: 'error',
                timeout: 3000,
                layout: 'bottomRight',
                queue: false
            }).show();
        }

        canvas.onclick = board_click;
        aiButton.disabled = false;
    })
    .catch(error => {
        new Noty({
            text: error.message,
            type: 'error',
            timeout: 3000,
            layout: 'bottomRight',
            queue: false
        }).show();

        canvas.onclick = board_click;
        aiButton.disabled = false;
    });
}

document.getElementById("aithink").onclick = async ()=>{
    await ai_think();
    if(aigame && board.winner == 0) {
        ai_think();
    }
}

function showposchange(){
    showpos = document.getElementById("showPos").checked;
    localStorage.setItem("showpos", JSON.stringify(showpos));
    drawHexBoard();
}

function rotatechange() {
    rotatedegree = document.getElementById("rotateboard").value;
    localStorage.setItem("rotatedegree", JSON.stringify(rotatedegree));
    drawHexBoard();
}

function scalechange(){
    scalevalue = document.getElementById("scaleboard").value;
    localStorage.setItem("scalevalue", JSON.stringify(scalevalue));
    drawHexBoard();
}

document.getElementById("aistart").onclick = () => {
    aigame = true;
    document.getElementById("gamemode").innerText = "人机对弈";
    ai_think();
}

document.getElementById("aistop").onclick = () => {
    aigame = false;
    document.getElementById("gamemode").innerText = "人类对弈";
}

window.onload = function() {
    window.addEventListener('resize', drawHexBoard);
    if(!localStorage.getItem("showpos")){
        localStorage.setItem("showpos", "false");
    }
    if(!localStorage.getItem("rotatedegree")){
        localStorage.setItem("rotatedegree", "0");
    }
    if(!localStorage.getItem("scalevalue")){
        localStorage.setItem("scalevalue", "100");
    }
    showpos = JSON.parse(localStorage.getItem("showpos"))
    rotatedegree = JSON.parse(localStorage.getItem("rotatedegree"))
    scalevalue = JSON.parse(localStorage.getItem("scalevalue"))
    document.getElementById("showPos").checked = showpos;
    document.getElementById("rotateboard").value = rotatedegree;
    document.getElementById("scaleboard").value = scalevalue;
    drawHexBoard();
    makeHistory();
};