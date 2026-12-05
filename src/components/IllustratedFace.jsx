// A parametric, golden line-art portrait whose proportions change with age.
// It is an artistic illustration (not a likeness and not AI): head shape,
// eye position, features, hair and clothing are interpolated between
// age keyframes so one face visibly grows from a newborn into a young man.

const KEYS = [
  // age, W, H, jaw, eyeY, eyeSp, eyeW, eyeH, open, nose, mouthY, mouthW, hairH, fringe, curl, neck, shoulder, chub, collar, tie, swaddle
  [0,   92, 92, 0.8, 0.18, 0.34, 15, 7,  0, 9,  0.52, 14, 4,  0, 1, 0,  0,   1,   0, 0, 1],
  [1,   94, 98, 0.78, 0.17, 0.35, 16, 11, 1, 10, 0.53, 16, 10, 0.2, 0.8, 18, 70, 1, 0, 0, 0],
  [3,   92, 104, 0.74, 0.15, 0.36, 16, 11, 1, 12, 0.54, 18, 18, 0.55, 0.2, 22, 88, 0.8, 0.2, 0, 0],
  [6,   90, 110, 0.68, 0.12, 0.37, 16, 10, 1, 15, 0.55, 20, 22, 0.75, 0, 26, 104, 0.5, 1, 0, 0],
  [10,  88, 116, 0.6, 0.1, 0.37, 15, 9.5, 1, 18, 0.56, 22, 24, 0.8, 0, 30, 120, 0.25, 1, 1, 0],
  [15,  86, 124, 0.52, 0.07, 0.38, 15, 8.5, 1, 22, 0.57, 24, 28, 0.6, 0, 36, 150, 0.05, 1, 0.3, 0],
  [21,  86, 128, 0.47, 0.05, 0.39, 15, 8, 1, 24, 0.58, 25, 26, 0.35, 0, 40, 172, 0, 1, 0, 0],
  [34,  88, 130, 0.45, 0.05, 0.39, 15, 8, 1, 25, 0.58, 26, 24, 0.25, 0, 42, 180, 0, 1, 0, 0],
]
const NAMES = ['age', 'W', 'H', 'jaw', 'eyeY', 'eyeSp', 'eyeW', 'eyeH', 'open', 'nose', 'mouthY', 'mouthW', 'hairH', 'fringe', 'curl', 'neck', 'shoulder', 'chub', 'collar', 'tie', 'swaddle']

function paramsAt(age) {
  const a = Math.max(0, Math.min(34, age))
  let i = 0
  while (i < KEYS.length - 2 && KEYS[i + 1][0] < a) i++
  const A = KEYS[i]
  const B = KEYS[i + 1]
  let k = (a - A[0]) / (B[0] - A[0] || 1)
  k = Math.max(0, Math.min(1, k))
  k = k * k * (3 - 2 * k)
  const p = {}
  NAMES.forEach((n, j) => (p[n] = A[j] + (B[j] - A[j]) * k))
  return p
}

export default function IllustratedFace({ age = 0, className = '', draw = 1 }) {
  const p = paramsAt(age)
  const cx = 200
  const cy = 205
  const { W, H } = p
  const top = cy - H
  const chin = cy + H

  const head = [
    `M ${cx} ${top}`,
    `C ${cx + W * 0.6} ${top} ${cx + W} ${cy - H * 0.62} ${cx + W} ${cy - H * 0.08}`,
    `C ${cx + W} ${cy + H * 0.5} ${cx + W * p.jaw} ${chin} ${cx} ${chin}`,
    `C ${cx - W * p.jaw} ${chin} ${cx - W} ${cy + H * 0.5} ${cx - W} ${cy - H * 0.08}`,
    `C ${cx - W} ${cy - H * 0.62} ${cx - W * 0.6} ${top} ${cx} ${top} Z`,
  ].join(' ')

  const eyeY = cy + H * p.eyeY
  const ex = W * p.eyeSp * 2.6
  const eye = (sx) => {
    const x = cx + sx * ex * 0.5
    const w = p.eyeW
    const h = p.eyeH * p.open
    return (
      <g key={sx}>
        {p.open < 0.5 ? (
          <path d={`M ${x - w} ${eyeY} Q ${x} ${eyeY + 7} ${x + w} ${eyeY}`} opacity={1 - p.open * 2} />
        ) : null}
        {p.open > 0 && (
          <g opacity={Math.min(1, p.open * 1.4)}>
            <path d={`M ${x - w} ${eyeY} Q ${x} ${eyeY - h * 1.35} ${x + w} ${eyeY}`} />
            <path d={`M ${x - w} ${eyeY} Q ${x} ${eyeY + h * 0.9} ${x + w} ${eyeY}`} opacity="0.55" />
            <circle cx={x} cy={eyeY - h * 0.1} r={h * 0.62} fill="rgba(226,194,125,.55)" stroke="none" />
            <circle cx={x + h * 0.2} cy={eyeY - h * 0.35} r={h * 0.18} fill="#fff6e0" stroke="none" />
          </g>
        )}
        {/* brows */}
        <path
          d={`M ${x - w * 1.1} ${eyeY - 16 - H * 0.04} Q ${x} ${eyeY - 24 - H * 0.05} ${x + w * 1.1} ${eyeY - 17 - H * 0.04}`}
          opacity={0.35 + 0.6 * Math.min(1, age / 15)}
          strokeWidth={1.6 + Math.min(1.4, age / 14)}
        />
      </g>
    )
  }

  const noseTop = eyeY + 8
  const noseBottom = eyeY + p.nose + 14
  const mouthY = cy + H * p.mouthY
  const ear = (sx) => {
    const x = cx + sx * W
    const y = eyeY + 6
    const s = 14 + H * 0.12
    return <path key={'e' + sx} d={`M ${x} ${y - s * 0.6} C ${x + sx * s * 0.9} ${y - s * 0.9} ${x + sx * s * 0.9} ${y + s * 0.9} ${x} ${y + s * 0.7}`} />
  }

  // Hair
  const hairTop = top - p.hairH
  const hair = `M ${cx - W * 1.03} ${cy - H * 0.05}
    C ${cx - W * 1.12} ${cy - H * 0.8} ${cx - W * 0.6} ${hairTop} ${cx} ${hairTop}
    C ${cx + W * 0.6} ${hairTop} ${cx + W * 1.12} ${cy - H * 0.8} ${cx + W * 1.03} ${cy - H * 0.05}`
  const fy = top + H * 0.42 * p.fringe
  const fringe = `M ${cx - W * 0.98} ${cy - H * 0.2}
    C ${cx - W * 0.7} ${fy - 6} ${cx - W * 0.3} ${fy + 8} ${cx + W * 0.05} ${fy}
    C ${cx + W * 0.35} ${fy - 8} ${cx + W * 0.7} ${fy - 2} ${cx + W * 0.98} ${cy - H * 0.22}`

  const neckTop = chin - 14
  const nb = chin + p.neck
  const sW = p.shoulder

  return (
    <svg viewBox="0 0 400 480" className={className} role="img" aria-label={`Illustrated portrait, age ${Math.round(age)}`}>
      <defs>
        <radialGradient id="faceFill" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="rgba(243,223,176,.16)" />
          <stop offset="100%" stopColor="rgba(243,223,176,0)" />
        </radialGradient>
        <filter id="goldGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="goldStroke" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff1cf" />
          <stop offset="100%" stopColor="#d2ab62" />
        </linearGradient>
      </defs>
      <g
        fill="none"
        stroke="url(#goldStroke)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#goldGlow)"
        style={{ opacity: draw }}
      >
        {/* Body / swaddle */}
        {p.swaddle > 0.01 && (
          <g opacity={p.swaddle}>
            <path d={`M ${cx - W * 1.25} ${cy + 10} C ${cx - W * 1.5} ${cy + 160} ${cx - 40} ${cy + 250} ${cx + 30} ${cy + 255} C ${cx + W * 1.3} ${cy + 250} ${cx + W * 1.55} ${cy + 130} ${cx + W * 1.2} ${cy + 5}`} />
            <path d={`M ${cx - W * 1.25} ${cy + 10} C ${cx - W * 0.6} ${cy - H * 1.5} ${cx + W * 0.6} ${cy - H * 1.5} ${cx + W * 1.2} ${cy + 5}`} opacity="0.7" />
            <path d={`M ${cx - W * 1.1} ${cy + 70} C ${cx - 20} ${cy + 150} ${cx + 60} ${cy + 120} ${cx + W * 1.3} ${cy + 80}`} opacity="0.6" />
            <path d={`M ${cx - W * 0.9} ${cy + 140} C ${cx - 10} ${cy + 200} ${cx + 70} ${cy + 180} ${cx + W * 1.05} ${cy + 150}`} opacity="0.45" />
          </g>
        )}
        {p.swaddle < 0.99 && (
          <g opacity={1 - p.swaddle}>
            <path d={`M ${cx - 20} ${neckTop} L ${cx - 22} ${nb}`} />
            <path d={`M ${cx + 20} ${neckTop} L ${cx + 22} ${nb}`} />
            <path d={`M ${cx - 22} ${nb} C ${cx - sW * 0.6} ${nb + 6} ${cx - sW} ${nb + 18} ${cx - sW - 10} ${480}`} />
            <path d={`M ${cx + 22} ${nb} C ${cx + sW * 0.6} ${nb + 6} ${cx + sW} ${nb + 18} ${cx + sW + 10} ${480}`} />
            {p.collar > 0.01 && (
              <g opacity={p.collar}>
                <path d={`M ${cx - 26} ${nb - 6} L ${cx} ${nb + 34} L ${cx + 26} ${nb - 6}`} />
                <path d={`M ${cx - 26} ${nb - 6} L ${cx - 48} ${nb + 22} L ${cx - 6} ${nb + 30}`} opacity="0.8" />
                <path d={`M ${cx + 26} ${nb - 6} L ${cx + 48} ${nb + 22} L ${cx + 6} ${nb + 30}`} opacity="0.8" />
                <path d={`M ${cx} ${nb + 34} L ${cx} ${480}`} opacity="0.35" />
              </g>
            )}
            {p.tie > 0.01 && (
              <path opacity={p.tie} d={`M ${cx - 8} ${nb + 30} L ${cx + 8} ${nb + 30} L ${cx + 12} ${nb + 110} L ${cx} ${nb + 124} L ${cx - 12} ${nb + 110} Z`} />
            )}
          </g>
        )}

        {/* Head */}
        <path d={head} fill="url(#faceFill)" />
        {ear(-1)}
        {ear(1)}

        {/* Hair */}
        {p.curl > 0.01 && (
          <path opacity={p.curl} d={`M ${cx - 6} ${top + 18} C ${cx - 20} ${top - 2} ${cx + 6} ${top - 22} ${cx + 14} ${top - 6} C ${cx + 20} ${top + 6} ${cx + 4} ${top + 12} ${cx} ${top + 2}`} />
        )}
        {p.hairH > 6 && <path d={hair} opacity={Math.min(1, (p.hairH - 6) / 10)} />}
        {p.fringe > 0.05 && <path d={fringe} opacity={Math.min(1, p.fringe * 1.4)} />}
        {p.hairH > 14 && (
          <path
            opacity={Math.min(0.6, (p.hairH - 14) / 10)}
            d={`M ${cx - W * 0.5} ${hairTop + 12} C ${cx - W * 0.2} ${hairTop + 4} ${cx + W * 0.25} ${hairTop + 10} ${cx + W * 0.55} ${hairTop + 22}`}
          />
        )}

        {/* Eyes */}
        {eye(-1)}
        {eye(1)}

        {/* Nose */}
        <path
          d={`M ${cx - 4} ${noseTop} C ${cx - 6} ${noseTop + (noseBottom - noseTop) * 0.6} ${cx - 2} ${noseBottom - 6} ${cx - 2} ${noseBottom - 4}`}
          opacity={Math.min(0.7, age / 18)}
          strokeWidth="1.6"
        />
        <path d={`M ${cx - 9 - age * 0.08} ${noseBottom} Q ${cx} ${noseBottom + 6} ${cx + 9 + age * 0.08} ${noseBottom}`} strokeWidth="1.8" />

        {/* Mouth */}
        <path d={`M ${cx - p.mouthW} ${mouthY} Q ${cx} ${mouthY + 10 + (1 - p.open) * -4} ${cx + p.mouthW} ${mouthY}`} />
        <path d={`M ${cx - p.mouthW * 0.5} ${mouthY + 12} Q ${cx} ${mouthY + 15} ${cx + p.mouthW * 0.5} ${mouthY + 12}`} opacity="0.35" strokeWidth="1.4" />

        {/* Baby cheeks */}
        {p.chub > 0.05 && (
          <g opacity={p.chub * 0.45} strokeWidth="1.4">
            <path d={`M ${cx - W * 0.72} ${mouthY - 22} q -6 14 6 24`} />
            <path d={`M ${cx + W * 0.72} ${mouthY - 22} q 6 14 -6 24`} />
          </g>
        )}
      </g>
    </svg>
  )
}
