import { useEffect, useRef } from 'react'
import { createChart, CandlestickSeries } from 'lightweight-charts'

export default function App() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const chart = createChart(ref.current!, { width: 800, height: 400 })
    const series = chart.addSeries(CandlestickSeries)
    series.setData([
      { time: '2026-12-24', open: 100, high: 110, low: 95, close: 105 },
      { time: '2026-12-25', open: 105, high: 115, low: 100, close: 98 },
      { time: '2026-12-26', open: 98, high: 108, low: 92, close: 106 },
      { time: '2026-12-29', open: 106, high: 120, low: 104, close: 118 },
    ])
    return () => chart.remove()
  }, [])

  return <div ref={ref} />
}