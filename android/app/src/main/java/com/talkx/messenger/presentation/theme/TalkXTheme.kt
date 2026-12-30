package com.talkx.messenger.presentation.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

val TalkXIndigo = Color(0xFF7C5CFF)
val TalkXBlue = Color(0xFF3B82F6)
val TalkXDarkBg = Color(0xFF0B0D17)
val TalkXDarkSurface = Color(0xFF121626)
val TalkXAmoledBg = Color(0xFF000000)

enum class TalkXThemeMode { LIGHT, DARK, AMOLED }

@Composable
fun TalkXTheme(
    mode: TalkXThemeMode = TalkXThemeMode.DARK,
    accent: Color = TalkXIndigo,
    content: @Composable () -> Unit
) {
    val colors = when (mode) {
        TalkXThemeMode.LIGHT -> lightColorScheme(
            primary = accent,
            secondary = TalkXBlue,
            background = Color(0xFFF5F7FB),
            surface = Color(0xFFFFFFFF),
        )
        TalkXThemeMode.DARK -> darkColorScheme(
            primary = accent,
            secondary = TalkXBlue,
            background = TalkXDarkBg,
            surface = TalkXDarkSurface,
        )
        TalkXThemeMode.AMOLED -> darkColorScheme(
            primary = accent,
            secondary = TalkXBlue,
            background = TalkXAmoledBg,
            surface = Color(0xFF090A0F),
        )
    }

    MaterialTheme(colorScheme = colors, content = content)
}
