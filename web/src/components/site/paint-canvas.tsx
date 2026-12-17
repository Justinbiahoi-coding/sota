// Abstract expressionist paint strokes — SVG background layer
// ViewBox 0 0 1000 1000, preserveAspectRatio="none" → fills container at any height
// mix-blend-mode: multiply → paints look real on white bg, overlap darkens naturally

export function PaintCanvas() {
  return (
    <svg
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 1000 1000"
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        mixBlendMode: "multiply",
      }}
    >
      {/* ── Layer 1: Large colour washes ───────────────────────────────── */}
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        {/* Cyan sweep — top */}
        <path
          d="M-20,75 C200,52 480,88 920,65 C960,63 1030,72 1060,78"
          stroke="#38bdf8"
          strokeWidth="90"
          opacity="0.13"
        />

        {/* Yellow horizontal — upper band */}
        <path
          d="M-20,195 C120,175 340,215 680,188 C780,182 900,198 1060,190"
          stroke="#fbbf24"
          strokeWidth="75"
          opacity="0.14"
        />

        {/* Lavender diagonal sweep */}
        <path
          d="M60,430 C220,408 500,448 780,432 C860,429 950,440 1060,435"
          stroke="#c084fc"
          strokeWidth="80"
          opacity="0.12"
        />

        {/* Deep blue — right arc */}
        <path
          d="M820,80 C870,145 930,210 970,290 C985,320 992,350 1010,380"
          stroke="#3b82f6"
          strokeWidth="70"
          opacity="0.14"
        />

        {/* Orange wash — mid-lower */}
        <path
          d="M-20,635 C160,615 400,648 680,635 C780,631 900,642 1060,636"
          stroke="#fb923c"
          strokeWidth="72"
          opacity="0.13"
        />

        {/* Purple band */}
        <path
          d="M80,748 C280,728 560,755 840,742 C900,739 968,748 1060,744"
          stroke="#a855f7"
          strokeWidth="68"
          opacity="0.11"
        />

        {/* Gold — lower */}
        <path
          d="M-20,845 C210,830 480,850 740,840 C840,837 940,846 1060,842"
          stroke="#d97706"
          strokeWidth="65"
          opacity="0.15"
        />
      </g>

      {/* ── Layer 2: Medium brush strokes ──────────────────────────────── */}
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M540,72 C572,60 618,78 658,66" stroke="#ef4444" strokeWidth="32" opacity="0.3" />
        <path
          d="M260,140 C305,124 362,148 408,134"
          stroke="#fb923c"
          strokeWidth="28"
          opacity="0.32"
        />
        <path
          d="M118,308 C155,292 198,315 238,300"
          stroke="#06b6d4"
          strokeWidth="30"
          opacity="0.28"
        />
        <path
          d="M608,328 C652,312 714,338 762,322"
          stroke="#fbbf24"
          strokeWidth="26"
          opacity="0.34"
        />
        <path
          d="M342,492 C385,478 435,500 480,486"
          stroke="#f472b6"
          strokeWidth="30"
          opacity="0.28"
        />
        <path
          d="M698,578 C740,564 785,585 828,572"
          stroke="#2dd4bf"
          strokeWidth="27"
          opacity="0.3"
        />
        <path
          d="M72,718 C115,702 162,724 205,710"
          stroke="#d97706"
          strokeWidth="28"
          opacity="0.33"
        />
        <path
          d="M595,768 C645,752 712,774 765,758"
          stroke="#3b82f6"
          strokeWidth="26"
          opacity="0.3"
        />
        <path
          d="M242,890 C290,875 345,898 392,882"
          stroke="#ec4899"
          strokeWidth="29"
          opacity="0.28"
        />
        <path
          d="M695,912 C738,897 792,920 840,904"
          stroke="#38bdf8"
          strokeWidth="26"
          opacity="0.3"
        />
        <path
          d="M448,172 C492,156 545,178 590,162"
          stroke="#a855f7"
          strokeWidth="27"
          opacity="0.28"
        />
        <path
          d="M118,548 C158,534 208,556 252,540"
          stroke="#fb923c"
          strokeWidth="25"
          opacity="0.3"
        />
        <path
          d="M820,480 C858,466 898,488 935,474"
          stroke="#fbbf24"
          strokeWidth="28"
          opacity="0.3"
        />
        <path
          d="M380,650 C420,636 468,658 510,642"
          stroke="#c084fc"
          strokeWidth="26"
          opacity="0.28"
        />
      </g>

      {/* ── Layer 3: Fine scribble details ─────────────────────────────── */}
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path
          d="M390,112 C405,100 422,118 438,106 C454,95 470,112 486,100"
          stroke="#3b82f6"
          strokeWidth="8"
          opacity="0.4"
        />
        <path
          d="M195,272 C208,262 224,278 240,266 C256,254 272,270 288,258"
          stroke="#f472b6"
          strokeWidth="7"
          opacity="0.42"
        />
        <path
          d="M645,440 C658,434 676,444 692,438"
          stroke="#fbbf24"
          strokeWidth="9"
          opacity="0.45"
        />
        <path
          d="M845,338 C858,330 876,342 892,334"
          stroke="#ef4444"
          strokeWidth="7"
          opacity="0.4"
        />
        <path
          d="M148,392 C162,383 180,396 196,386 C212,376 228,390 244,380"
          stroke="#2dd4bf"
          strokeWidth="8"
          opacity="0.4"
        />
        <path
          d="M498,608 C514,600 532,612 548,604"
          stroke="#fb923c"
          strokeWidth="8"
          opacity="0.42"
        />
        <path
          d="M348,702 C362,693 380,706 396,697"
          stroke="#a855f7"
          strokeWidth="7"
          opacity="0.4"
        />
        <path
          d="M748,820 C762,811 780,824 796,814"
          stroke="#3b82f6"
          strokeWidth="8"
          opacity="0.4"
        />
        <path
          d="M520,962 C535,953 554,966 570,956 C586,946 602,960 618,950"
          stroke="#06b6d4"
          strokeWidth="7"
          opacity="0.38"
        />
        <path
          d="M140,948 C155,938 173,952 190,942"
          stroke="#d97706"
          strokeWidth="8"
          opacity="0.4"
        />
      </g>

      {/* ── Layer 4: Paint blobs / splats ──────────────────────────────── */}
      <g>
        <ellipse
          cx="88"
          cy="118"
          rx="46"
          ry="28"
          transform="rotate(-18 88 118)"
          fill="#fbbf24"
          opacity="0.42"
        />
        <ellipse
          cx="828"
          cy="258"
          rx="38"
          ry="22"
          transform="rotate(22 828 258)"
          fill="#ec4899"
          opacity="0.35"
        />
        <ellipse
          cx="425"
          cy="672"
          rx="42"
          ry="26"
          transform="rotate(-12 425 672)"
          fill="#06b6d4"
          opacity="0.35"
        />
        <ellipse
          cx="178"
          cy="845"
          rx="34"
          ry="20"
          transform="rotate(14 178 845)"
          fill="#fb923c"
          opacity="0.38"
        />
        <ellipse
          cx="728"
          cy="952"
          rx="40"
          ry="24"
          transform="rotate(-8 728 952)"
          fill="#c084fc"
          opacity="0.33"
        />
        <ellipse
          cx="560"
          cy="285"
          rx="30"
          ry="18"
          transform="rotate(28 560 285)"
          fill="#38bdf8"
          opacity="0.38"
        />
        <ellipse
          cx="295"
          cy="558"
          rx="35"
          ry="21"
          transform="rotate(-20 295 558)"
          fill="#d97706"
          opacity="0.38"
        />
        <ellipse
          cx="862"
          cy="718"
          rx="32"
          ry="19"
          transform="rotate(16 862 718)"
          fill="#f472b6"
          opacity="0.35"
        />
      </g>

      {/* ── Accent dots (small paint drops) ───────────────────────────── */}
      <g>
        {[
          [310, 88, "#ec4899", 0.5],
          [780, 155, "#fbbf24", 0.5],
          [125, 468, "#3b82f6", 0.48],
          [650, 525, "#ef4444", 0.5],
          [445, 762, "#2dd4bf", 0.48],
          [875, 598, "#a855f7", 0.45],
          [220, 925, "#fbbf24", 0.5],
          [735, 388, "#fb923c", 0.5],
        ].map(([cx, cy, fill, opacity], i) => (
          <circle
            key={i}
            cx={cx as number}
            cy={cy as number}
            r="8"
            fill={fill as string}
            opacity={opacity as number}
          />
        ))}
      </g>
    </svg>
  )
}
