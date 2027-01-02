const std = @import("std");
const pele = @import("pele");

fn pass(allocator: std.mem.Allocator, sources: []const []const u8, writer: ?*std.Io.Writer, corpus: bool) !usize {
    var total: usize = 0;
    for (sources) |source| {
        var svg = std.Io.Writer.Allocating.init(allocator);
        defer svg.deinit();
        var meta = pele.renderWithOptions(allocator, source, &svg.writer, .{ .now_ms = 1768478400000 }) catch |err| {
            if (!corpus) return err;
            switch (@as(anyerror, err)) {
                error.InvalidDiagram, error.UnsupportedDiagram, error.UnsupportedSyntax, error.LimitExceeded, error.SemanticError, error.EmptyDiagram, error.UnsupportedText, error.InvalidDimensions, error.UnsupportedShape => try writer.?.writeInt(u32, 0, .little),
                else => return err,
            }
            continue;
        };
        defer meta.deinit();
        const bytes = svg.written();
        if (bytes.len == 0) return error.EmptySVG;
        if (writer) |out| {
            try out.writeInt(u32, @intCast(bytes.len), .little);
            try out.writeAll(bytes);
        }
        total += bytes.len;
    }
    return total;
}

pub fn main(init: std.process.Init) !void {
    const allocator = init.gpa;
    var input_buffer: [4096]u8 = undefined;
    var input = std.Io.File.stdin().readerStreaming(init.io, &input_buffer);
    var output_buffer: [4096]u8 = undefined;
    var output = std.Io.File.stdout().writerStreaming(init.io, &output_buffer);
    while (true) {
        const n = input.interface.takeInt(u32, .little) catch |err| switch(err) {
            error.EndOfStream => return,
            else => return err,
        };
        const text = try allocator.alloc(u8, n);
        defer allocator.free(text);
        try input.interface.readSliceAll(text);
        _ = try pass(allocator, &.{text}, &output.interface, true);
        try output.interface.flush();
    }
}
