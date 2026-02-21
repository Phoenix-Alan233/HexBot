CXX = g++
CXXFLAGS = -O2 -static
TARGET = hexbot.exe

SRCS = main.cpp mcts.cpp tactics.cpp io.cpp board.cpp
OBJS = $(SRCS:.cpp=.o)

$(TARGET): $(OBJS)
	$(CXX) $(CXXFLAGS) -o $@ $^

%.o: %.cpp
	$(CXX) $(CXXFLAGS) -c -o $@ $<

clean:
	rm -f *.o hexbot.exe

.PHONY: clean
