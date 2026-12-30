# Flask microservice: receives the 180 lines, replies with the computer's line.
from flask import Flask, jsonify, request

from predict import LEVELS, computer_move

app = Flask(__name__)


@app.get("/health")
def health():
    return jsonify(status="ok")


@app.post("/move")
def move():
    data = request.get_json(silent=True)
    board = data.get("board") if isinstance(data, dict) else None
    mark = data.get("mark") if isinstance(data, dict) else None
    if (not isinstance(board, list) or len(board) != 180
            or any(s not in ("", "x", "o") for s in board) or mark not in ("x", "o")):
        return jsonify(error="Need 180 lines and mark 'x' or 'o'."), 400
    level = data.get("level", "hard")
    if level not in list(LEVELS):
        return jsonify(error="Unknown level."), 400
    if "" not in board:
        return jsonify(error="The game is already over."), 400

    drawn = [1 if s else 0 for s in board]
    # boxes holds the owner of each finished box
    boxes = data.get("boxes") or [""] * 81
    theirs = "x" if mark == "o" else "o"
    score = [boxes.count(theirs), boxes.count(mark)]  # [opponent, computer]
    return jsonify(position=computer_move(drawn, score, level))


if __name__ == "__main__":
    app.run(port=8000)
