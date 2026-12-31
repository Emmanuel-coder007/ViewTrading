import { useEffect, useRef, useState } from 'react'
import { createChart, CandlestickSeries, createSeriesMarkers } from 'lightweight-charts'

const SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT']
const INTERVALS = ['1m', '5m', '15m', '1h', '4h', '1d']

type Candle = { time: number; open: number; high: number; low: number; close: number }

function findFairValueGaps(c: Candle[]) {
  const markers: any[] = []
  for (let i = 2; i < c.length; i++) {
    if (c[i].low > c[i - 2].high) {
      markers.push({ time: c[i - 1].time, position: 'belowBar', shape: 'arrowUp', color: '#26a69a', text: 'FVG' })
    } else if (c[i].high < c[i - 2].low) {
      markers.push({ time: c[i - 1].time, position: 'aboveBar', shape: 'arrowDown', color: '#ef5350', text: 'FVG' })
    }
  }
  return markers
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
        createSeriesMarkers(series, showFvg ? findFairValueGaps(data) : [])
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