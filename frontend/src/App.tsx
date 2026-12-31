import { useEffect, useRef } from 'react'
import { createChart, CandlestickSeries } from 'lightweight-charts'

export default function App() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const chart = createChart(ref.current!, { width: 900, height: 450 })
    const series = chart.addSeries(CandlestickSeries)

    fetch('http://localhost:8000/candles')
      .then((res) => res.json())
      .then((data) => series.setData(data))

    return () => chart.remove()
  }, [])

  return <div ref={ref} />
}