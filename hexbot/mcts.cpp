#include "mcts.h"

// ==================== MCTS 内部数据 ====================

double preval[121];                       // 先验价值（预热得到的初始评分）
int trie[N][121];                         // MCTS 树（trie[节点][落子位置] = 子节点编号）
int vis_cnt[N], win_cnt[N], son_cnt[N];   // 访问次数、胜利次数、子节点数
int p[130], cnt[130], tot;                // p: 空位列表, cnt: 预热胜利计数, tot: 树节点总数

int ban[121];                             // 标记被剪枝的位置
double tmplg;                             // 缓存 log(vis_cnt[u])，避免重复计算

// UCB 公式：根据搜索深度奇偶性选择不同的探索常数
inline double ucb(int u, int son, int dep) {
    if (dep % 2 == 0) {
        return (double)win_cnt[son] / vis_cnt[son] + C * sqrt(tmplg / vis_cnt[son]);
    } else {
        return (1 - (double)win_cnt[son] / vis_cnt[son]) + C2 * sqrt(tmplg / vis_cnt[son]);
    }
}

// 返回节点的真实胜率
inline double TRUE_value(int u) {
    return (double)win_cnt[u] / vis_cnt[u];
}

// ==================== 随机访问序列（O(1) 删除 + 随机取）====================

struct random_visit {
    int seq[205], pos[205];
    int n;

    void init(int _n) {
        n = _n;
        shuffle(seq + 1, seq + n + 1, rng);
        for (int i = 1; i <= n; i++) pos[seq[i]] = i;
    }

    void erase(int x) {
        seq[pos[x]] = seq[n];
        pos[seq[n]] = pos[x];
        --n;
    }

    int random_get() {
        return seq[rng() % n + 1];
    }
} can;

int st[205];  // MCTS 搜索路径栈

bool cmp(int i, int j) {
    return cnt[i] < cnt[j];
}

int dis[11][11];

// ==================== MCTS 主搜索 ====================

pii solve() {
    memset(trie, 0, sizeof(trie)), tot = 0;
    memset(vis_cnt, 0, sizeof(vis_cnt));
    memset(win_cnt, 0, sizeof(win_cnt));
    memset(son_cnt, 0, sizeof(son_cnt));
    memset(cnt, 0, sizeof(cnt));

    vector<pii> first_turn;

    // 如果对手上一步落在边界上，立即启动边界保护
    {
        vector<pii> ans = check_boundary(test, lasx, lasy);
        if (ans.size())
            return ans[rng() % (int)ans.size()];
    }
    
    // 检测桥接威胁
    {
        vector<pii> ans = check(test, lasx, lasy);
        if ((int)ans.size() > 1) {
            first_turn = ans;
        }
    }

    // 检测边界稳定结构，排除不必要的落子点
    {
        if (type == 1) {
            for (int i = 0; i < 10; i++) {
                if (test.a[1][i] == 0 && test.a[0][i] != 1 && test.a[0][i + 1] != 1) {
                    ban[i] = ban[i + 1] = 1;
                }
            }
            for (int i = 1; i <= 10; i++) {
                if (test.a[9][i] == 0 && test.a[10][i - 1] != 1 && test.a[10][i] != 1) {
                    ban[110 + i - 1] = ban[110 + i] = 1;
                }
            }
        }
        else {
            for (int i = 0; i < 10; i++) {
                if (test.a[i][1] == 1 && test.a[i][0] != 0 && test.a[i + 1][0] != 0) {
                    ban[11 * i] = ban[11 * (i + 1)] = 1;
                }
            }
            for (int i = 1; i <= 10; i++) {
                if (test.a[i][9] == 1 && test.a[i - 1][10] != 0 && test.a[i][10] != 0) {
                    ban[11 * (i - 1) + 10] = ban[11 * i + 10] = 1;
                }
            }
        }
    }

    // BFS 剪枝：只保留已落子点 DIS 步内的位置
    {
        memset(dis, -1, sizeof(dis));
        queue<pii> q;
        for (int i = 0; i < 11; i++) {
            for (int j = 0; j < 11; j++) {
                if (test.a[i][j] != -1) {
                    dis[i][j] = 0;
                    q.push(make_pair(i, j));
                }
            }
        }
        while (!q.empty()) {
            pii u = q.front(); q.pop();
            for (int d = 0; d < 6; d++) {
                int x = u.first + dx[d], y = u.second + dy[d];
                if (x >= 0 && y >= 0 && x < 11 && y < 11 && dis[x][y] == -1) {
                    dis[x][y] = dis[u.first][u.second] + 1;
                    q.push(make_pair(x, y));
                }
            }
        }
        for (int i = 0; i < 11; i++) {
            for (int j = 0; j < 11; j++) {
                if (dis[i][j] > DIS) {
                    ban[i * 11 + j] = 1;
                } else {
                    ban[i * 11 + j] = 0;
                }
            }
        }
    }

    // 收集所有空位
    int len = 0;
    for (int i = 0; i < 11; i++) {
        for (int j = 0; j < 11; j++) {
            if (test.a[i][j] == -1) {
                p[++len] = id[i][j];
            }
        }
    }

    // 预热阶段：随机模拟 PREPARE 次，估算每个位置的先验价值
    for (int _ = 1; _ <= PREPARE; _++) {
        shuffle(p + 1, p + len + 1, rng);
        tmp = test;
        for (int i = 1; i <= len; i++) {
            if (tmp.doit(p[i] / 11, p[i] % 11)) {
                for (int j = i; j >= 1; j -= 2) ++cnt[p[j]];
                break;
            }
        }
    }
    for (int i = 0; i < 121; i++) {
        preval[i] = coef * (double)cnt[i] / PREPARE;
    }
    sort(p + 1, p + len + 1, cmp);

    // MCTS 主循环：20 万次模拟
    int _r = 0;
    while (_r <= 200000) {
        ++_r;
        for (int i = 1; i <= len; i++) can.seq[i] = p[i];
        can.init(len);
        tmp = test;

        int u = 0, top = 1, win = 0, lasv = -1, dep = 0, flag = 0;
        st[1] = u;
        while (1) {
            int v = -1;
            if (flag || son_cnt[u] != 121 - tmp.round) {
                // 还没展开完，或者已经进入随机模拟阶段
                vector<pii> ans;
                if (lasv != -1 && dep > 1) {
                    ans = check(tmp, lasv / 11, lasv % 11);
                    if (!ans.size()) ans = check_boundary(tmp, lasv / 11, lasv % 11);
                }
                if (ans.size() == 1) {
                    int id = rng() % (int)ans.size();
                    v = ans[id].first * 11 + ans[id].second;
                } else if (ans.size()) {
                    shuffle(ans.begin(), ans.end(), rng);
                    for (auto i : ans) {
                        int vv = i.first * 11 + i.second;
                        if (!trie[u][vv]) {
                            v = vv;
                            break;
                        }
                    }
                    if (v == -1) {
                        v = ans[0].first * 11 + ans[0].second;
                        tmplg = log(vis_cnt[u]);
                        double argmax = ucb(u, trie[u][v], dep) + preval[v];
                        for (int i = 1; i < (int)ans.size(); i++) {
                            int vv = ans[i].first * 11 + ans[i].second;
                            double val = ucb(u, trie[u][vv], dep) + preval[vv];
                            if (val > argmax) {
                                argmax = val;
                                v = vv;
                            }
                        }
                    }
                } else {
                    if (flag) {
                        v = can.seq[1];
                    } else {
                        for (int i = 1; i <= can.n; i++) {
                            if (!trie[u][can.seq[i]]) {
                                v = can.seq[i];
                                break;
                            }
                        }
                    }
                }
            } else {
                // 所有子节点都已展开，用 UCB 选最优
                vector<pii> ans;
                if (lasv != -1 && dep > 1) {
                    ans = check(tmp, lasv / 11, lasv % 11);
                    if (!ans.size()) ans = check_boundary(tmp, lasv / 11, lasv % 11);
                } else if (lasv == -1 && first_turn.size()) {
                    ans = first_turn;
                }
                if ((int)ans.size() == 1) {
                    int id = rng() % (int)ans.size();
                    v = ans[id].first * 11 + ans[id].second;
                } else if (ans.size()) {
                    v = ans[0].first * 11 + ans[0].second;
                    tmplg = log(vis_cnt[u]);
                    double argmax = ucb(u, trie[u][v], dep) + preval[v];
                    for (int i = 1; i < (int)ans.size(); i++) {
                        int vv = ans[i].first * 11 + ans[i].second;
                        double val = ucb(u, trie[u][vv], dep) + preval[vv];
                        if (val > argmax) {
                            argmax = val;
                            v = vv;
                        }
                    }
                } else {
                    v = can.seq[1];
                    tmplg = log(vis_cnt[u]);
                    double argmax = ucb(u, trie[u][v], dep) + preval[v];
                    if (dep == 0 && ban[v]) argmax = -1e9;
                    for (int i = 2; i <= can.n; i++) {
                        if (dep == 0 && ban[can.seq[i]]) continue;
                        double val = ucb(u, trie[u][can.seq[i]], dep) + preval[can.seq[i]];
                        if (val > argmax) {
                            argmax = val;
                            v = can.seq[i];
                        }
                    }
                }
            }

            // 展开新节点
            if (!flag && !trie[u][v]) {
                trie[u][v] = ++tot; ++son_cnt[u];
                flag = 1;
            }
            if (trie[u][v]) {
                u = trie[u][v];
                st[++top] = u;
            }
            can.erase(v);

            // 落子，检查是否结束
            if (tmp.doit(v / 11, v % 11)) {
                if (dep % 2 == 0) win = 1;
                else win = 0;
                break;
            }
            ++dep; lasv = v;
        }

        // 反向传播：更新路径上所有节点的统计
        for (int i = 1; i <= top; i++) {
            ++vis_cnt[st[i]];
            if (win) ++win_cnt[st[i]];
        }
    }

    // 选择胜率最高的落子（排除被剪枝的位置）
    int ans = p[1];
    for (int i = 1; i <= len; i++) {
        if (vis_cnt[trie[0][ans]] == 1) {
            ans = p[i];
            continue;
        }
        if (vis_cnt[trie[0][p[i]]] == 1) continue;
        if (ban[ans] || (!ban[p[i]] && TRUE_value(trie[0][p[i]]) > TRUE_value(trie[0][ans]))) {
            ans = p[i];
        }
    }
    return {ans / 11, ans % 11};
}
