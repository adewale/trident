// Reaziii/pele_kotlin (ed0b6d25e0293c62c9195b73e404e2e25682c7e7).
import io.pele.Pele
import io.pele.errors.PeleError
import io.pele.types.RenderOptions
import io.pele.types.SvgOutputMode

internal fun renderer(now: Long): (String) -> String {
    val options = RenderOptions(nowEpochMs = now, outputMode = SvgOutputMode.CSS_VARIABLES)
    return { source -> Pele.render(source, options).svg }
}

internal fun isRejection(e: Exception): Boolean = e is PeleError
