#pragma once
#include "board.h"

// 控制台显色
void color(string s);

// 报错并退出
void pushlog(string Log);

// 在 (x,y) 落子
void placeAt(int x, int y);

// 棋谱记号转坐标（如 "h4" -> (3, 7)）
void input_to_axis(string s, int &x, int &y);

// 坐标转棋谱记号
string axis_to_output(int x, int y);
