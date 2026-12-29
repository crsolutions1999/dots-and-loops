// Turn order and marks. Box scoring is in DotsRules.cs.
using DotsAndBoxes.Models;

namespace DotsAndBoxes.Services;

public static class GameRules
{
    // user2 ("x") moves first. Completing a box earns another move,
    // otherwise the turn passes. Moves must be in the order played.
    public static int WhoseTurn(Game game, IReadOnlyList<Move> moves)
    {
        if (moves.Count == 0) return game.User2Id;

        var last = moves[^1];
        var drawn = moves.Select(m => m.Position).ToHashSet();
        if (DotsRules.Completes(drawn, last.Position)) return last.UserId;

        return last.UserId == game.User2Id ? game.User1Id : game.User2Id;
    }

    public static string MarkFor(Game game, int userId) => userId == game.User2Id ? "x" : "o";
}
