import { useEffect, useRef, useState } from 'react'
import { createChart, CandlestickSeries } from 'lightweight-charts'

const SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT']
const INTERVALS = ['1m', '5m', '15m', '1h', '4h', '1d']

export default function App() {
  const ref = useRef<HTMLDivElement>(null)
  const [symbol, setSymbol] = useState('BTCUSDT')
  const [interval, setInterval] = useState('1h')

  useEffect(() => {
    const chart = createChart(ref.current!, { width: 900, height: 450 })
    const series = chart.addSeries(CandlestickSeries)

    fetch(`http://localhost:8000/candles?symbol=${symbol}&interval=${interval}`)
      .then((res) => res.json())
      .then((data) => series.setData(data))

    return () => chart.remove()
  }, [symbol, interval])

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
      <div ref={ref} />
    </div>
  )
}