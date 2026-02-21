#include "tactics.h"

vector<pii> check_boundary(maze &x, int lasx, int lasy) {
    int my_col = x.a[lasx][lasy] ^ 1;
    if (!(tval[lasx][lasy] & (1 << my_col))) return {};
    vector<pii> ans;
    for (int d = 0; d < 6; d++) {
        int x1 = lasx + dx[d], y1 = lasy + dy[d];
        int x2 = lasx + dx[(d + 1) % 6], y2 = lasy + dy[(d + 1) % 6];
        if (x1 >= 0 && x1 < 11 && x2 >= 0 && x2 < 11 && y1 >= 0 && y1 < 11 && y2 >= 0 && y2 < 11) {
            int c1 = x.a[x1][y1], c2 = x.a[x2][y2];
            if ((tval[x1][y1] & (1 << my_col)) && c1 == -1 && c2 == my_col) ans.emplace_back(x1, y1);
            if ((tval[x2][y2] & (1 << my_col)) && c2 == -1 && c1 == my_col) ans.emplace_back(x2, y2);
        }
    }
    return ans;
}

vector<pii> check(maze &u, int lasx, int lasy) {
    static int val[8];
    int c0 = u.a[lasx][lasy];
    for (int d = 0; d < 6; d++) {
        int x = lasx + dx[d], y = lasy + dy[d];
        if (x < 0 || x >= 11 || y < 0 || y >= 11) val[d] = -2;
        else val[d] = u.a[x][y];
    }
    vector<pii> ans;
    val[6] = val[0]; val[7] = val[1];
    for (int d = 0; d < 6; d++) {
        if (val[d] == (c0 ^ 1) && val[d] == val[d + 2] && val[d + 1] == -1)
            ans.emplace_back(lasx + dx[(d + 1) % 6], lasy + dy[(d + 1) % 6]);
    }
    return ans;
}
