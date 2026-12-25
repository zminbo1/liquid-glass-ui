// 由 tokens/tokens.json 自动生成，请不要直接修改
import SwiftUI

enum LG {
    private static func dyn(_ l: UInt32, _ d: UInt32) -> Color {
        Color(UIColor { $0.userInterfaceStyle == .dark ? ui(d) : ui(l) })
    }
    private static func ui(_ v: UInt32) -> UIColor {
        UIColor(red: CGFloat((v >> 16) & 0xFF) / 255, green: CGFloat((v >> 8) & 0xFF) / 255,
                blue: CGFloat(v & 0xFF) / 255, alpha: CGFloat((v >> 24) & 0xFF) / 255)
    }

    enum Palette {
        static let bg = dyn(0xFFFFFFFF, 0xFF0A0B10)
        static let paper = dyn(0xFFF7F5F0, 0xFF14151B)
        static let win = dyn(0xFFFBFAF7, 0xFF17181F)
        static let ink = dyn(0xFF12131A, 0xFFF5F5F8)
        static let ink2 = dyn(0xAD12131A, 0xB3F5F5F8)
        static let hair = dyn(0x2112131A, 0x26FFFFFF)
        static let fill = dyn(0x1312131A, 0x1CFFFFFF)
        static let fill2 = dyn(0x2612131A, 0x33FFFFFF)
        static let accent = dyn(0xFF1A43E0, 0xFF8AA3FF)
        static let on = dyn(0xFFFFFFFF, 0xFF0A0F24)
        static let red = dyn(0xFFC92A12, 0xFFFF8A70)
        static let green = dyn(0xFF11783F, 0xFF6FDC9C)
        static let amber = dyn(0xFF9A5700, 0xFFFFC470)
        static let scrim = dyn(0x4D0E101E, 0x7A000000)
    }
    enum Radius {
        static let s: CGFloat = 14
        static let m: CGFloat = 22
        static let l: CGFloat = 30
        static let xl: CGFloat = 36
    }
    enum Space {
        static let s1: CGFloat = 4
        static let s2: CGFloat = 8
        static let s3: CGFloat = 12
        static let s4: CGFloat = 16
        static let s5: CGFloat = 20
        static let s6: CGFloat = 24
        static let s8: CGFloat = 32
        static let s10: CGFloat = 40
        static let s16: CGFloat = 64
    }
    enum Motion {
        /// 跟手：旋钮、滑杆、拖动，紧贴手指
        static let follow = Animation.interpolatingSpring(mass: 1, stiffness: 420, damping: 34)
        /// 轻快：标签镜片、开关、菜单出现
        static let snappy = Animation.interpolatingSpring(mass: 1, stiffness: 330, damping: 26)
        /// 标准：默认选择，大多数进入和退出
        static let standard = Animation.interpolatingSpring(mass: 1, stiffness: 260, damping: 24)
        /// 柔和：大面积移动：页面、面板、通知
        static let gentle = Animation.interpolatingSpring(mass: 1, stiffness: 190, damping: 20)
        /// 弹跳：成功反馈、图标、少量点缀
        static let bouncy = Animation.interpolatingSpring(mass: 1, stiffness: 170, damping: 12)
        /// 液态：漂浮、融合、数字和进度变化
        static let liquid = Animation.interpolatingSpring(mass: 1, stiffness: 60, damping: 11)
    }
}
