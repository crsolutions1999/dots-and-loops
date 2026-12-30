// Asks the Python AI microservice for the computer's move.
using DotsAndBoxes.Models;

namespace DotsAndBoxes.Services;

public class ComputerPlayer(HttpClient http, ILogger<ComputerPlayer> log)
{
    public const string Name = "computer";

    public static readonly string[] Levels = ["easy", "medium", "hard", "too_hard"];

    // The computer account has an empty password hash, so nobody can log in as it
    public static bool Is(User user) => user.PasswordHash == "" &&
        user.Username.Equals(Name, StringComparison.OrdinalIgnoreCase);

    public async Task<int> ChooseSquare(string[] board, string[] boxes, string mark, string level)
    {
        try
        {
            var response = await http.PostAsJsonAsync("move", new { board, boxes, mark, level });
            response.EnsureSuccessStatusCode();
            var reply = await response.Content.ReadFromJsonAsync<Reply>();
            return reply!.Position;
        }
        catch (Exception e)
        {
            // Keep the game playable if the AI service is down
            log.LogError(e, "AI service failed; playing a simple move");
            var free = Enumerable.Range(0, board.Length).Where(i => board[i] == "").ToArray();

            // Still claim a box if one has only this side left
            var finishing = free.Where(i => Enumerable.Range(0, 81).Any(box =>
                DotsRules.Sides(box).Contains(i) &&
                DotsRules.Sides(box).All(side => side == i || board[side] != ""))).ToArray();
            if (finishing.Length > 0) return finishing[0];

            return free[Random.Shared.Next(free.Length)];
        }
    }

    private record Reply(int Position);
}
