package com.nico.wildarea

import android.os.Bundle
import android.view.HapticFeedbackConstants
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.focusable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.pager.VerticalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.rotary.onRotaryScrollEvent
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.wear.compose.material.MaterialTheme
import androidx.wear.compose.material.Text
import kotlinx.coroutines.launch
import java.time.LocalDate
import kotlin.math.abs

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { MaterialTheme { EventPager() } }
    }
}

/** Píxeles de rotary acumulados para pasar una pantalla. Un "clic" del bisel de Galaxy los supera solo. */
private const val ROTARY_THRESHOLD = 30f

@Composable
private fun EventPager() {
    val entries = remember { entriesForToday() }
    val pager = rememberPagerState { entries.size }
    val scope = rememberCoroutineScope()
    val focus = remember { FocusRequester() }
    val view = LocalView.current
    val accumulated = remember { floatArrayOf(0f) }

    LaunchedEffect(Unit) { focus.requestFocus() }

    VerticalPager(
        state = pager,
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Black)
            .onRotaryScrollEvent { event ->
                accumulated[0] += event.verticalScrollPixels
                if (abs(accumulated[0]) >= ROTARY_THRESHOLD) {
                    val step = if (accumulated[0] > 0) 1 else -1
                    accumulated[0] = 0f
                    val target = (pager.targetPage + step).coerceIn(0, entries.lastIndex)
                    if (target != pager.targetPage) {
                        view.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
                        scope.launch { pager.animateScrollToPage(target) }
                    }
                }
                true
            }
            .focusRequester(focus)
            .focusable(),
    ) { page ->
        EntryScreen(entries[page], page + 1, entries.size)
    }
}

/** El domingo 15/11 muestra lo del domingo; cualquier otro día (incluido el 14), lo del sábado. */
private fun entriesForToday(): List<Entry> {
    val today = if (LocalDate.now() == SUNDAY) EventDay.SUN else EventDay.SAT
    return ENTRIES.filter { it.day == null || it.day == today }
}

private val SUNDAY: LocalDate = LocalDate.of(2026, 11, 15)

@Composable
private fun EntryScreen(entry: Entry, position: Int, total: Int) {
    val accent = Color(entry.color)
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.radialGradient(listOf(accent.copy(alpha = 0.22f), Color.Black))),
        contentAlignment = Alignment.Center,
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center,
            modifier = Modifier.padding(horizontal = 24.dp),
        ) {
            Image(
                painter = painterResource(entry.image),
                contentDescription = entry.name,
                modifier = Modifier.size(72.dp),
            )
            Text(
                text = entry.name,
                color = Color.White,
                fontSize = 17.sp,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
                textAlign = TextAlign.Center,
            )
            Spacer(Modifier.height(4.dp))
            CpRow(label = "Sin clima", level = entry.level, cp = entry.maxCp, color = Color.White)
            Spacer(Modifier.height(4.dp))
            if (entry.boostedLevel != null && entry.boostedMaxCp != null) {
                CpRow(label = "Potenciado", level = entry.boostedLevel, cp = entry.boostedMaxCp, color = Color(0xFF7FD6FF))
            } else {
                Text("Nivel fijo, sin bonus de clima", color = Color(0xFF9A9A9A), fontSize = 11.sp)
            }
            Spacer(Modifier.height(4.dp))
            Text("$position / $total", color = Color(0xFF777777), fontSize = 10.sp)
        }
    }
}

@Composable
private fun CpRow(label: String, level: Int, cp: Int, color: Color) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Column(horizontalAlignment = Alignment.End, modifier = Modifier.width(78.dp)) {
            Text(label, color = color.copy(alpha = 0.8f), fontSize = 11.sp)
            Text("Nv $level", color = Color(0xFF8A8A8A), fontSize = 10.sp)
        }
        Spacer(Modifier.width(8.dp))
        Box(
            modifier = Modifier
                .background(color.copy(alpha = 0.14f), RoundedCornerShape(10.dp))
                .padding(horizontal = 10.dp, vertical = 2.dp),
        ) {
            Text("PC $cp", color = color, fontSize = 20.sp, fontWeight = FontWeight.Bold)
        }
    }
}
