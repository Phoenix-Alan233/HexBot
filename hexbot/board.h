#pragma once
#include "common.h"

// 棋盘结构（含并查集）
struct maze {
    int a[11][11];   // 棋盘状态：-1 空, 0 先手(红), 1 后手(蓝)
    int f[121];      // 并查集父节点
    int val[121];    // 边界连通标记（位运算：1=上, 2=下, 4=左, 8=右）
    int nowcol;      // 当前该谁下（0=先手, 1=后手）
    int round;       // 当前回合数

    void init() {
        memset(a, -1, sizeof(a));
        memset(val, 0, sizeof(val));
        memset(tval, 0, sizeof(tval));

        nowcol = 0; round = 0;
        for (int i = 0; i < 11; i++) {
            for (int j = 0; j < 11; j++) {
                if (i == 0) val[id[i][j]] |= 1;
                if (i == 10) val[id[i][j]] |= 2;
                if (j == 0) val[id[i][j]] |= 4;
                if (j == 10) val[id[i][j]] |= 8;
                if (i == 0 || i == 10) tval[i][j] |= 1;
                if (j == 0 || j == 10) tval[i][j] |= 2;
            }
        }
        for (int i = 0; i < 121; i++) f[i] = i;
    }

    // 并查集查找（带路径压缩）
    int find(int x) {
        return f[x] == x ? x : f[x] = find(f[x]);
    }

    // 并查集合并，同时合并边界标记
    void merge(int x, int y) {
        x = find(x); y = find(y);
        if (x == y) return;
        val[y] |= val[x];
        f[x] = y;
    }

    // 在 (x,y) 落子，合并相邻同色棋子，返回是否获胜
    // 先手赢：上下边界连通 (val & 3) == 3
    // 后手赢：左右边界连通 (val & 12) == 12
    bool doit(int x, int y) {
        a[x][y] = nowcol; nowcol ^= 1; ++round;
        for (int d = 0; d < 6; d++) {
            int xx = x + dx[d], yy = y + dy[d];
            if (xx >= 0 && yy >= 0 && xx < 11 && yy < 11 && a[xx][yy] == a[x][y]) {
                merge(id[x][y], id[xx][yy]);
            }
        }
        if (a[x][y] == 0) {
            return (val[find(id[x][y])] & 3) == 3;
        } else {
            return (val[find(id[x][y])] & 12) == 12;
        }
    }

    // 调试用：打印棋盘
    void output();
};

extern maze test, tmp;
extern int lasx, lasy;
