// 由 tokens/tokens.json 自动生成，请不要直接修改
package lg

import androidx.compose.animation.core.spring
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

class LGColors(
    val bg: Color,
    val paper: Color,
    val win: Color,
    val ink: Color,
    val ink2: Color,
    val hair: Color,
    val fill: Color,
    val fill2: Color,
    val accent: Color,
    val on: Color,
    val red: Color,
    val green: Color,
    val amber: Color,
    val scrim: Color,
)

object LG {
    val light = LGColors(
        bg = Color(0xFFFFFFFF),
        paper = Color(0xFFFFFFFF),
        win = Color(0xFFFFFFFF),
        ink = Color(0xFF12131A),
        ink2 = Color(0xAD12131A),
        hair = Color(0x2112131A),
        fill = Color(0x1312131A),
        fill2 = Color(0x2612131A),
        accent = Color(0xFF1A43E0),
        on = Color(0xFFFFFFFF),
        red = Color(0xFFC92A12),
        green = Color(0xFF11783F),
        amber = Color(0xFF9A5700),
        scrim = Color(0x4D0E101E),
    )
    val dark = LGColors(
        bg = Color(0xFF0A0B10),
        paper = Color(0xFF14151B),
        win = Color(0xFF17181F),
        ink = Color(0xFFF5F5F8),
        ink2 = Color(0xB3F5F5F8),
        hair = Color(0x26FFFFFF),
        fill = Color(0x1CFFFFFF),
        fill2 = Color(0x33FFFFFF),
        accent = Color(0xFF8AA3FF),
        on = Color(0xFF0A0F24),
        red = Color(0xFFFF8A70),
        green = Color(0xFF6FDC9C),
        amber = Color(0xFFFFC470),
        scrim = Color(0x7A000000),
    )

    object Radius {
        val s = 14.dp
        val m = 22.dp
        val l = 30.dp
        val xl = 36.dp
    }
    object Space {
        val s1 = 4.dp
        val s2 = 8.dp
        val s3 = 12.dp
        val s4 = 16.dp
        val s5 = 20.dp
        val s6 = 24.dp
        val s8 = 32.dp
        val s10 = 40.dp
        val s16 = 64.dp
    }
    object Type {
        val display = 44.sp // 行高 1.1，字重 640
        val title = 28.sp // 行高 1.2，字重 640
        val heading = 20.sp // 行高 1.3，字重 640
        val body = 16.sp // 行高 1.6，字重 400
        val label = 15.sp // 行高 1.4，字重 560
        val note = 14.sp // 行高 1.45，字重 400
        val tiny = 13.sp // 行高 1.4，字重 400
    }
    /** Compose 的阻尼比 = c / (2 * sqrt(k)) */
    object Motion {
        /** 跟手：旋钮、滑杆、拖动，紧贴手指 */
        fun <T> follow() = spring<T>(dampingRatio = 0.8295f, stiffness = 420f)
        /** 轻快：标签镜片、开关、菜单出现 */
        fun <T> snappy() = spring<T>(dampingRatio = 0.7156f, stiffness = 330f)
        /** 标准：默认选择，大多数进入和退出 */
        fun <T> standard() = spring<T>(dampingRatio = 0.7442f, stiffness = 260f)
        /** 柔和：大面积移动：页面、面板、通知 */
        fun <T> gentle() = spring<T>(dampingRatio = 0.7255f, stiffness = 190f)
        /** 弹跳：成功反馈、图标、少量点缀 */
        fun <T> bouncy() = spring<T>(dampingRatio = 0.4602f, stiffness = 170f)
        /** 液态：漂浮、融合、数字和进度变化 */
        fun <T> liquid() = spring<T>(dampingRatio = 0.71f, stiffness = 60f)
    }
}
