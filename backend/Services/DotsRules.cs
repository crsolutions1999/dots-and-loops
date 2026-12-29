// Dots and Boxes on 10x10 dots. Lines 0-89 are horizontal, 90-179 vertical.
namespace DotsAndBoxes.Services;

public static class DotsRules
{
    // The four lines around box 0 to 80
    public static int[] Sides(int box)
    {
        int r = box / 9, c = box % 9;
        return [r * 9 + c, (r + 1) * 9 + c, 90 + r * 10 + c, 90 + r * 10 + c + 1];
    }

    // Is this line one side of a box whose four lines are all drawn?
    public static bool Completes(IReadOnlySet<int> drawn, int position) =>
        Enumerable.Range(0, 81).Any(box =>
            Sides(box).Contains(position) && Sides(box).All(drawn.Contains));

    // A box belongs to whoever drew its last line. Moves must be in the order played.
    public static string[] Boxes(IEnumerable<(int Position, string Mark)> moves)
    {
        var boxes = Enumerable.Repeat("", 81).ToArray();
        var drawn = new HashSet<int>();
        foreach (var (position, mark) in moves)
        {
            drawn.Add(position);
            for (var box = 0; box < 81; box++)
                if (boxes[box] == "" && Sides(box).All(drawn.Contains)) boxes[box] = mark;
        }
        return boxes;
    }
}
