/** Draws an object at its true size beside something familiar. Lengths are centimetres. */
export function ScaleFigure({
  name,
  width,
  height,
  image,
}: { name: string; width: number; height: number; image: string }) {
  const large = Math.max(width, height) > 62
  const reference = large ? { width: 46, height: 170 } : { width: 21, height: 29.7 }
  const tall = Math.max(height, reference.height)
  const gap = large ? Math.max(22, tall * 0.06) : 7
  const margin = tall * 0.04
  const full = width + gap + reference.width
  const left = width + gap
  const beside = large ? "một người cao 1,7 m" : "một tờ giấy A4"
  return (
    <figure className="sota-scale">
      <svg
        viewBox={`${-margin} ${-margin} ${full + margin * 2} ${tall + margin * 2}`}
        role="img"
        aria-label={`${name} đặt cạnh ${beside}, đúng tỉ lệ`}
      >
        <image
          href={image}
          x={0}
          y={tall - height}
          width={width}
          height={height}
          preserveAspectRatio="xMidYMax meet"
        />
        {large ? (
          <g fill="currentColor" transform={`translate(${left} ${tall - 170})`}>
            <circle cx="23" cy="11.5" r="10.5" />
            <path d="M15 25h16c6 0 9 4 10 9l4 41c0 5-6 6-7 1l-5-30v39l-2 79c0 7-8 7-8 0l-1-69h-1l-1 69c0 7-8 7-8 0l-2-79V46l-5 30c-1 5-7 4-7-1l4-41c1-5 4-9 10-9Z" />
          </g>
        ) : (
          <g
            transform={`translate(${left} ${tall - 29.7})`}
            fill="none"
            stroke="currentColor"
            strokeWidth={tall * 0.008}
          >
            <path d="M0 0h16l5 5v24.700H0Z" />
            <path d="M16 0v5h5M3.500 11h14M3.500 15h14M3.500 19h9" />
          </g>
        )}
        <path
          d={`M${-margin} ${tall}H${full + margin}`}
          stroke="currentColor"
          strokeWidth={tall * 0.006}
        />
      </svg>
      <figcaption>
        {tall > 2500 ? "Chấm nhỏ bên phải là một người cao 1,7 m." : `Cạnh ${beside}, đúng tỉ lệ.`}
      </figcaption>
    </figure>
  )
}
