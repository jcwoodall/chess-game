<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Buggy Chess</title>
  <style>
    body { font-family: sans-serif; text-align: center; }
    #board {
      display: grid;
      grid-template-columns: repeat(8, 64px);
      grid-template-rows: repeat(8, 64px);
      width: 512px;
      margin: 20px auto;
      border: 3px solid #333;
    }
    .square {
      font-size: 42px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      user-select: none;
    }
    .light { background: #f0d9b5; }
    .dark { background: #b58863; }
    .selected { outline: 4px solid yellow; outline-offset: -4px; }
  </style>
</head>
<body>
  <h1>Buggy Chess</h1>
  <p id="status">White to move</p>
  <div id="board"></div>

  <script>
    const pieces = {
      r: "♜", n: "♞", b: "♝", q: "♛", k: "♚", p: "♟",
      R: "♖", N: "♘", B: "♗", Q: "♕", K: "♔", P: "♙"
    };

    let board = [
      ["r","n","b","q","k","b","n","r"],
      ["p","p","p","p","p","p","p","p"],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["","","","","","","",""],
      ["P","P","P","P","P","P","P","P"],
      ["R","N","B","Q","K","B","N","R"]
    ];

    let selected = null;
    let turn = "white";

    const boardEl = document.getElementById("board");
    const statusEl = document.getElementById("status");

    function isWhite(piece) {
      return piece && piece === piece.toUpperCase();
    }

    function pieceColor(piece) {
      if (!piece) return null;
      return isWhite(piece) ? "white" : "black";
    }

    function render() {
      boardEl.innerHTML = "";

      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const square = document.createElement("div");
          square.className = "square " + ((r + c) % 2 === 0 ? "light" : "dark");

          if (selected && selected.r === r && selected.c === c) {
            square.classList.add("selected");
          }

          square.textContent = pieces[board[r][c]] || "";
          square.onclick = () => clickSquare(r, c);
          boardEl.appendChild(square);
        }
      }

      statusEl.textContent = `${turn[0].toUpperCase() + turn.slice(1)} to move`;
    }

    function clickSquare(r, c) {
      const clicked = board[r][c];

      if (!selected) {
        if (clicked && pieceColor(clicked) === turn) {
          selected = { r, c };
        }
      } else {
        const from = selected;
        const piece = board[from.r][from.c];

        if (isValidMove(piece, from.r, from.c, r, c)) {
          board[r][c] = piece;
          board[from.r][from.c] = "";
          turn = turn === "white" ? "black" : "white";
        }

        selected = null;
      }

      render();
    }

    function isValidMove(piece, fr, fc, tr, tc) {
      if (!piece) return false;
      if (fr === tr && fc === tc) return false;

      const target = board[tr][tc];

      if (target && pieceColor(target) === pieceColor(piece)) {
        return false;
      }

      const dr = tr - fr;
      const dc = tc - fc;
      const absR = Math.abs(dr);
      const absC = Math.abs(dc);
      const lower = piece.toLowerCase();
      const color = pieceColor(piece);
      const dir = color === "white" ? -1 : 1;

      if (lower === "p") {
        if (dc === 0 && !target) {
          if (dr === dir) return true;

          // BUG #1:
          // Pawns can move two squares from ANY rank, not just their starting rank.
          if (dr === 2 * dir && !board[fr + dir][fc]) return true;
        }

        if (absC === 1 && dr === dir && target) return true;

        return false;
      }

      if (lower === "n") {
        return (absR === 2 && absC === 1) || (absR === 1 && absC === 2);
      }

      if (lower === "b") {
        // BUG #2:
        // Bishop should check if path is clear, but this allows jumping.
        return absR === absC;
      }

      if (lower === "r") {
        return (fr === tr || fc === tc) && pathClear(fr, fc, tr, tc);
      }

      if (lower === "q") {
        return (
          ((fr === tr || fc === tc) || absR === absC) &&
          pathClear(fr, fc, tr, tc)
        );
      }

      if (lower === "k") {
        // BUG #3:
        // King incorrectly allowed to move up to 2 squares.
        return absR <= 2 && absC <= 2;
      }

      return false;
    }

    function pathClear(fr, fc, tr, tc) {
      const stepR = Math.sign(tr - fr);
      const stepC = Math.sign(tc - fc);

      let r = fr + stepR;
      let c = fc + stepC;

      while (r !== tr || c !== tc) {
        if (board[r][c]) return false;
        r += stepR;
        c += stepC;
      }

      return true;
    }

    render();
  </script>
</body>
</html>
