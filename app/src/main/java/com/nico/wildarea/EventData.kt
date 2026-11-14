// Generado por tools/generate.js — no editar a mano.
package com.nico.wildarea

enum class EventDay { SAT, SUN }

data class Entry(
    /** null = ambos días. */
    val day: EventDay?,
    val color: Long,
    val name: String,
    val image: Int,
    val level: Int,
    val maxCp: Int,
    val boostedLevel: Int?,
    val boostedMaxCp: Int?,
)

val ENTRIES = listOf(
    Entry(EventDay.SAT, 0xFFFF5A6E, "Zekrom", R.drawable.pk_zekrom, 20, 2307, 25, 2884),
    Entry(EventDay.SAT, 0xFFFF5A6E, "Kyurem (raid Blanco)", R.drawable.pk_kyurem_white, 20, 2042, 25, 2553),
    Entry(EventDay.SUN, 0xFFFF5A6E, "Reshiram", R.drawable.pk_reshiram, 20, 2307, 25, 2884),
    Entry(EventDay.SUN, 0xFFFF5A6E, "Kyurem (raid Negro)", R.drawable.pk_kyurem_black, 20, 2042, 25, 2553),
    Entry(EventDay.SAT, 0xFFE0408A, "Dialga", R.drawable.pk_dialga, 20, 2307, null, null),
    Entry(EventDay.SUN, 0xFFE0408A, "Palkia", R.drawable.pk_palkia, 20, 2280, null, null),
    Entry(null, 0xFFE0408A, "Duraludon G-Max", R.drawable.pk_duraludon, 20, 1753, null, null),
)
