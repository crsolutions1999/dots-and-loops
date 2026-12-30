# Uses the trained tree to choose the computer's line.
import random

import joblib
import pandas as pd

from train import BOXES, COLS, LINES, TOUCH

# How often the computer plays a random line: 0 = strongest, 1 = completely random
LEVELS = {"easy": 1.0, "medium": 0.5, "hard": 0.2, "too_hard": 0.0}

model = joblib.load("dots_tree.joblib")



def sides(board):
    return [sum(board[i] for i in box) for box in BOXES]


def computer_move(board, score, level="hard"):
    free = [i for i in range(LINES) if not board[i]]
    count = sides(board)
    touching = {i: [count[n] for n in TOUCH[i]] for i in free}
    finishing = [i for i in free if 3 in touching[i]]

    # Sometimes play a random line, so that you have a chance to win.
    # Never when a box is open: the computer always claims it.
    if not finishing and random.random() < LEVELS[level]:
        return random.choice(free)

    # Rules first: finish a box, otherwise do not give one away
    choices = (finishing
               or [i for i in free if 2 not in touching[i]] or free)

    # Then let the model pick the most promising of those moves
    rows = []
    for i in choices:
        after = board.copy()
        after[i] = 1
        new = sides(after)
        gained = sum(a == 3 and b == 4 for a, b in zip(count, new))
        rows.append(after + [new.count(k) for k in range(4)]
                    + [score[1] + gained, score[0]])
    probs = model.predict_proba(pd.DataFrame(rows, columns=COLS))
    classes = list(model.classes_)
    value = probs[:, classes.index("won")] - probs[:, classes.index("lost")]
    return choices[int(value.argmax())]


