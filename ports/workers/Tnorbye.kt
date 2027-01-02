// tnorbye/pele, kotlin-v1.13.0.1 (298f9f93f9e8e167fd22d3db05433a3febf57ce2).
import pele.PeleError
import pele.RenderOptions
import pele.render

internal fun renderer(now: Long): (String) -> String {
    val options = RenderOptions(now = now.toDouble())
    return { source -> render(source, options).svg }
}

internal fun isRejection(e: Exception): Boolean = e is PeleError
