#include "board.h"
#include "io.h"

void maze::output() {
    for (int i = 0; i < 11; i++) {
        for (int j = 0; j < i; j++) putchar(' ');
        for (int j = 0; j < 11; j++) {
            if (a[i][j] == -1) {
                color("GREY");
                if (i < 9)
                    printf("%c%d ", 'a' + j, (1 + i) % 10);
                else if (i == 9)
                    printf("%cA ", 'a' + j);
                else
                    printf("%cB ", 'a' + j);
            } else if (a[i][j] == 0) {
                color("RED");
                printf(" R ");
            } else {
                color("BLUE");
                printf(" B ");
            }
        }
        puts("");
    }
    puts("");
}
