#include "io.h"

void color(string s) {
    if (s == "RED") SetConsoleTextAttribute(GetStdHandle(STD_OUTPUT_HANDLE), FOREGROUND_RED);
    if (s == "GREEN") SetConsoleTextAttribute(GetStdHandle(STD_OUTPUT_HANDLE), FOREGROUND_INTENSITY | FOREGROUND_GREEN);
    if (s == "darkBLUE") SetConsoleTextAttribute(GetStdHandle(STD_OUTPUT_HANDLE), FOREGROUND_BLUE);
    if (s == "GREY") SetConsoleTextAttribute(GetStdHandle(STD_OUTPUT_HANDLE), FOREGROUND_INTENSITY);
    if (s == "YELLOW") SetConsoleTextAttribute(GetStdHandle(STD_OUTPUT_HANDLE), FOREGROUND_INTENSITY | FOREGROUND_RED | FOREGROUND_GREEN);
    if (s == "PURPLE") SetConsoleTextAttribute(GetStdHandle(STD_OUTPUT_HANDLE), FOREGROUND_INTENSITY | FOREGROUND_RED | FOREGROUND_BLUE);
    if (s == "BLUE") SetConsoleTextAttribute(GetStdHandle(STD_OUTPUT_HANDLE), FOREGROUND_INTENSITY | FOREGROUND_GREEN | FOREGROUND_BLUE);
}

void pushlog(string Log) {
    color("RED");
    cout << Log << endl;
    cout << " * message from ACEE_group_8" << endl;
    exit(1);
}

void placeAt(int x, int y) {
    if (x >= 0 && y >= 0) {
        if (test.a[x][y] != -1) {
            pushlog("Opponent places a chess on a placed position.");
        }
        if (test.doit(x, y)) {
#ifdef DEBUG
            puts("finish");
            system("clear");
            test.output();
            exit(0);
#endif
        }
        lasx = x; lasy = y;
    }
}

void input_to_axis(string s, int &x, int &y) {
    x = 0, y = 0;
    y = s[0] - 'a';
    string tem = s;
    s = s.substr(1);
    for (auto it : s)
        x = 10 * x + it - '0';
    x--;

    if (x >= 0 && x <= 10 && y >= 0 && y <= 10) ;
    else pushlog("Opponent places a chess on " + tem + "!?\nOpponent break the rules.");
}

string axis_to_output(int x, int y) {
    string _tmp_ = "";
    _tmp_ += char('a' + y);
    if (x <= 8) _tmp_ += char('1' + x);
    else if (x == 9) _tmp_ += "10";
    else _tmp_ += "11";
#ifdef DEBUG
    if (type == 0) {
        color("RED");
        printf("[ First  (Red)] Bot's turn: ");
    } else {
        color("BLUE");
        printf("[ Second  (Blue)] Bot's turn: ");
    }
#endif
    return _tmp_;
}
