#include "mcts.h"
#include "io.h"

// ==================== 全局变量定义 ====================

int type;
mt19937 rng(chrono::steady_clock::now().time_since_epoch().count());
int id[11][11], tval[11][11];
maze test, tmp;
int lasx, lasy;

// ==================== 主函数 ====================

int main() {
    for (int i = 0; i < 11; i++) {
        for (int j = 0; j < 11; j++) {
            id[i][j] = i * 11 + j;
        }
    }
    test.init();

    string s0;
    cin >> s0;
    if(s0 != "first") {
        printf("棋谱需要以 first 开头");
        exit(1);
    }

    // 第一手：没有输入则下默认位置
    if(!(cin >> s0)) {
        int x = 1, y = 2;
        cout << axis_to_output(x, y) << endl;
        exit(0);
    }
    int x, y;
    input_to_axis(s0, x, y);

    // 第二手：没有更多输入则下默认位置
    if(!(cin >> s0)) {
        int xx = 7, yy = 3;
        if (x == xx && y == yy) swap(xx, yy);
        cout << axis_to_output(xx, yy) << endl;
        exit(0);
    }

    // 处理 change（Pie 规则交换）
    if(s0 == "change") {
        test.nowcol ^= 1;
        placeAt(y, x);
    } else {
        placeAt(x, y);
        input_to_axis(s0, x, y);
        placeAt(x, y);
    }

    // 读取剩余历史落子
    while(cin >> s0) {
        input_to_axis(s0, x, y);
        placeAt(x, y);
    }

    // AI 决策
    pii cur = solve();
    x = cur.first, y = cur.second;
    cout << axis_to_output(x, y) << endl;
    
    return 0;
}
