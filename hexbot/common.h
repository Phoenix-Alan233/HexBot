#pragma once
#include <iostream>
#include <cstdio>
#include <cstring>
#include <cstdlib>
#include <cmath>
#include <algorithm>
#include <vector>
#include <queue>
#include <string>
#include <random>
#include <chrono>
#include <utility>
#include <Windows.h>
using namespace std;

typedef pair<int, int> pii;

// 六边形六个方向（顺时针）
const int dx[] = {-1, -1, 0, 1, 1, 0};
const int dy[] = {0, 1, 1, 0, -1, -1};

// MCTS 参数
const double coef = 0.03;                // 先验价值系数
const int PREPARE = 100;                 // 预热模拟次数
const int LIM = 200000, DEP = 2;         // 总模拟次数, 搜索深度
const int N = LIM + 5;                   // 树节点上限
const int DIS = 3;                       // BFS 剪枝半径
const double C = 0.42, C2 = 0.38;        // UCB 双参数

// 共享全局变量
extern int type;
extern mt19937 rng;
extern int id[11][11], tval[11][11];
