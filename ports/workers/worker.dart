import 'dart:convert';
import 'dart:io';
import 'dart:typed_data';
import 'package:pele_dart/pele_dart.dart';

Future<void> main() async {
  final options = RenderOptions(now: 1768478400000, outputMode: SvgOutputMode.cssVariables);
  final pending = BytesBuilder(copy:false);
  await for (final chunk in stdin) {
    pending.add(chunk);
    while (pending.length >= 4) {
      final bytes = pending.toBytes();
      final n = ByteData.sublistView(bytes).getUint32(0, Endian.little);
      if (bytes.length < n + 4) break;
      pending.clear();
      pending.add(Uint8List.sublistView(bytes, n + 4));
      final payload = Uint8List.sublistView(bytes, 4, n + 4);
      final bom = n >= 3 && payload[0] == 239 && payload[1] == 187 && payload[2] == 191;
      final source = (bom ? '\uFEFF' : '') + utf8.decode(payload);
      List<int> data;
      try {
        data = utf8.encode(render(source, options).svg);
      } on PeleError {
        data = [];
      }
      stdout.add((ByteData(4)..setUint32(0, data.length, Endian.little)).buffer.asUint8List());
      stdout.add(data);
      await stdout.flush();
    }
  }
  if (pending.length != 0) throw StateError('Truncated request');
}
