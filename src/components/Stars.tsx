interface Props {
  count: number
  size?: number
  animate?: boolean
}

/** 3-star rating display: earned stars are gold, the rest are dim outlines. */
export function Stars({ count, size = 20, animate = false }: Props) {
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`${count} of 3 stars`}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`star ${i < count ? 'earned' : 'empty'} ${animate && i < count ? 'pop' : ''}`}
          style={animate ? { animationDelay: `${i * 0.18}s` } : undefined}
        >
          ★
        </span>
      ))}
    </span>
  )
}
