import { useEffect, useRef, useState } from 'react'
import { createChart, CandlestickSeries } from 'lightweight-charts'

const SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT']
const INTERVALS = ['1m', '5m', '15m', '1h', '4h', '1d']

type Candle = { time: number; open: number; high: number; low: number; close: number }
type Gap = { start: number; end: number; top: number; bottom: number; bullish: boolean }

function findFairValueGaps(c: Candle[]): Gap[] {
  const gaps: Gap[] = []
  const last = c[c.length - 1].time
  for (let i = 2; i < c.length; i++) {
    const bullish = c[i].low > c[i - 2].high
    const bearish = c[i].high < c[i - 2].low
    if (!bullish && !bearish) continue

    const top = bullish ? c[i].low : c[i - 2].low
    const bottom = bullish ? c[i - 2].high : c[i].high

    let end = last
    for (let j = i + 1; j < c.length; j++) {
      const filled = bullish ? c[j].low <= top : c[j].high >= bottom
      if (filled) {
        end = c[j].time
        break
      }
    }
    gaps.push({ start: c[i - 1].time, end, top, bottom, bullish })
  }
  return gaps
}

class GapBoxes {
  chart: any
  series: any
  gaps: Gap[]
  constructor(gaps: Gap[]) {
    this.gaps = gaps
  }
  attached(param: any) {
    this.chart = param.chart
    this.series = param.series
  }
  paneViews() {
    const self = this
    return [
      {
        zOrder: () => 'bottom',
        renderer: () => ({
          draw: (target: any) => {
            target.useBitmapCoordinateSpace((scope: any) => {
              const ctx = scope.context
              for (const g of self.gaps) {
                const x1 = self.chart.timeScale().timeToCoordinate(g.start)
                const x2 = self.chart.timeScale().timeToCoordinate(g.end)
                const y1 = self.series.priceToCoordinate(g.top)
                const y2 = self.series.priceToCoordinate(g.bottom)
                if (x1 === null || x2 === null || y1 === null || y2 === null) continue
                ctx.fillStyle = g.bullish ? 'rgba(38,166,154,0.25)' : 'rgba(239,83,80,0.25)'
                ctx.fillRect(
                  x1 * scope.horizontalPixelRatio,
                  y1 * scope.verticalPixelRatio,
                  (x2 - x1) * scope.horizontalPixelRatio,
                  (y2 - y1) * scope.verticalPixelRatio,
                )
              }
            })
          },
        }),
      },
    ]
  }
}

export default function App() {
  const ref = useRef<HTMLDivElement>(null)
  const [symbol, setSymbol] = useState('BTCUSDT')
  const [interval, setInterval] = useState('1h')
  const [showFvg, setShowFvg] = useState(true)

  useEffect(() => {
    const chart = createChart(ref.current!, { width: 900, height: 450 })
    const series = chart.addSeries(CandlestickSeries)

    fetch(`http://localhost:8000/candles?symbol=${symbol}&interval=${interval}`)
      .then((res) => res.json())
      .then((data: Candle[]) => {
        series.setData(data as any)
        if (showFvg) series.attachPrimitive(new GapBoxes(findFairValueGaps(data)) as any)
      })

    return () => chart.remove()
  }, [symbol, interval, showFvg])

  return (
    <div>
      <select value={symbol} onChange={(e) => setSymbol(e.target.value)}>
        {SYMBOLS.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
      <select value={interval} onChange={(e) => setInterval(e.target.value)}>
        {INTERVALS.map((i) => (
          <option key={i}>{i}</option>
        ))}
      </select>
      <label>
        <input type="checkbox" checked={showFvg} onChange={(e) => setShowFvg(e.target.checked)} />
        Fair value gaps
      </label>
      <div ref={ref} />
    </div>
  )
}