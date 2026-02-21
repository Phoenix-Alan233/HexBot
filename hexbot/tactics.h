#pragma once
#include "board.h"

// 检测边界防守点：对手落在边界旁，我方需要堵住的位置
vector<pii> check_boundary(maze &x, int lasx, int lasy);

// 检测桥接威胁：对手两子夹空位，需要抢占的关键点
vector<pii> check(maze &u, int lasx, int lasy);
