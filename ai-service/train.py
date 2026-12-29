# Dots and Boxes, 10x10 dots: 180 lines, 81 boxes. Players alternate every move.
import random

import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import GroupShuffleSplit
from sklearn.tree import DecisionTreeClassifier

N = 10          # dots per side
B = N - 1       # boxes per side
H = N * B       # number of horizontal lines
LINES = 2 * H
GAMES = 3000

BOXES = [[r * B + c, (r + 1) * B + c, H + r * N + c, H + r * N + c + 1]
         for r in range(B) for c in range(B)]
TOUCH = [[n for n, box in enumerate(BOXES) if i in box] for i in range(LINES)]
COLS = [f"line{i}" for i in range(LINES)] + \
       ["sides0", "sides1", "sides2", "sides3", "my_score", "opp_score"]


def choose(board, count):
    """Finish a box if possible, else avoid giving a third side. Sometimes random."""
    free = [i for i in range(LINES) if not board[i]]
    if random.random() < 0.2:
        return random.choice(free)
    finish = [i for i in free if any(count[n] == 3 for n in TOUCH[i])]
    safe = [i for i in free if all(count[n] != 2 for n in TOUCH[i])]
    return random.choice(finish or safe or free)


def play_game():
    board, count, score, history = [0] * LINES, [0] * (B * B), [0, 0], []
    for turn in range(LINES):
        player = turn % 2
        i = choose(board, count)
        board[i] = 1
        for n in TOUCH[i]:
            count[n] += 1
            score[player] += count[n] == 4
        history.append((player, board + [count.count(k) for k in range(4)]
                        + [score[player], score[1 - player]]))
    winner = 0 if score[0] > score[1] else 1   # 81 boxes, so there is no draw
    return [(f, "won" if p == winner else "lost") for p, f in history]


if __name__ == "__main__":
    random.seed(42)
    X = np.zeros((GAMES * LINES, len(COLS)), dtype=np.int8)
    y, n = [], 0
    for game in range(GAMES):
        for features, result in play_game():
            X[n] = features
            y.append(result)
            n += 1
    df, y = pd.DataFrame(X, columns=COLS), np.array(y)
    groups = np.arange(len(df)) // LINES
    print("Dataset shape:", df.shape)

    split = GroupShuffleSplit(n_splits=1, test_size=0.2, random_state=42)
    train, test = next(split.split(df, groups=groups))
    model = DecisionTreeClassifier(max_depth=14, min_samples_leaf=50, random_state=42)
    model.fit(df.iloc[train], y[train])
    print("Test accuracy:", model.score(df.iloc[test], y[test]))
    joblib.dump(model, "dots_tree.joblib")
