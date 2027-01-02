import java.io.DataInputStream
import java.io.DataOutputStream

fun main() {
    val draw = renderer(1768478400000L)
    val input = DataInputStream(System.`in`)
    val out = DataOutputStream(System.out)
    while (true) {
        val header = input.readNBytes(4)
        if (header.isEmpty()) return
        check(header.size == 4)
        var n = 0
        for (i in 3 downTo 0) n = (n shl 8) or (header[i].toInt() and 255)
        val data = input.readNBytes(n)
        check(data.size == n)
        val svg = try {
            draw(data.decodeToString(throwOnInvalidSequence = true))
        } catch (e: Exception) {
            if (!isRejection(e)) throw e
            ""
        }
        val bytes = svg.toByteArray(Charsets.UTF_8)
        out.writeInt(Integer.reverseBytes(bytes.size))
        out.write(bytes)
        out.flush()
    }
}
