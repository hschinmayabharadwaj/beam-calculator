import { useEffect, useRef } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
)

const BeamDiagram = ({ beamData, loads, results }) => {
  const canvasRef = useRef(null)

  // Prepare data for charts
  const labels = results.points?.map(point => point.x.toFixed(1)) || []
  
  const deflectionData = {
    labels,
    datasets: [
      {
        label: 'Deflection (mm)',
        data: results.points?.map(point => point.deflection) || [],
        borderColor: 'rgb(75, 192, 192)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        tension: 0.4,
      },
    ],
  }

  const momentData = {
    labels,
    datasets: [
      {
        label: 'Bending Moment (kN⋅m)',
        data: results.points?.map(point => point.moment) || [],
        borderColor: 'rgb(255, 99, 132)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        tension: 0.4,
      },
    ],
  }

  const shearData = {
    labels,
    datasets: [
      {
        label: 'Shear Force (kN)',
        data: results.points?.map(point => point.shear) || [],
        borderColor: 'rgb(54, 162, 235)',
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        tension: 0.1,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Position along beam (m)'
        }
      },
      y: {
        title: {
          display: true,
          text: 'Value'
        }
      }
    },
  }

  // Draw beam diagram on canvas
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const { width, height } = canvas
    
    // Clear canvas
    ctx.clearRect(0, 0, width, height)
    
    // Draw beam
    const beamY = height / 2
    const beamStart = 50
    const beamEnd = width - 50
    const beamLength = beamEnd - beamStart
    
    // Beam line
    ctx.strokeStyle = '#333'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(beamStart, beamY)
    ctx.lineTo(beamEnd, beamY)
    ctx.stroke()
    
    // Supports
    const supportSize = 15
    if (beamData.supportType === 'simply-supported') {
      // Left support (pin)
      ctx.beginPath()
      ctx.moveTo(beamStart, beamY)
      ctx.lineTo(beamStart - supportSize/2, beamY + supportSize)
      ctx.lineTo(beamStart + supportSize/2, beamY + supportSize)
      ctx.closePath()
      ctx.fillStyle = '#666'
      ctx.fill()
      
      // Right support (roller)
      ctx.beginPath()
      ctx.arc(beamEnd, beamY + supportSize/2, supportSize/2, 0, 2 * Math.PI)
      ctx.fillStyle = '#666'
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(beamEnd - supportSize/2, beamY + supportSize)
      ctx.lineTo(beamEnd + supportSize/2, beamY + supportSize)
      ctx.stroke()
    } else if (beamData.supportType === 'cantilever') {
      // Fixed support at left
      ctx.fillStyle = '#666'
      ctx.fillRect(beamStart - 10, beamY - 10, 10, 20)
      
      // Hatching for fixed support
      ctx.strokeStyle = '#666'
      ctx.lineWidth = 1
      for (let i = 0; i < 5; i++) {
        ctx.beginPath()
        ctx.moveTo(beamStart - 10 + i * 3, beamY - 10)
        ctx.lineTo(beamStart - 15 + i * 3, beamY + 10)
        ctx.stroke()
      }
    }
    
    // Draw loads
    loads.forEach(load => {
      ctx.strokeStyle = 'red'
      ctx.fillStyle = 'red'
      ctx.lineWidth = 2
      
      if (load.type === 'point') {
        const x = beamStart + (load.position / beamData.length) * beamLength
        // Arrow for point load
        ctx.beginPath()
        ctx.moveTo(x, beamY - 30)
        ctx.lineTo(x, beamY)
        ctx.stroke()
        
        // Arrow head
        ctx.beginPath()
        ctx.moveTo(x, beamY)
        ctx.lineTo(x - 5, beamY - 10)
        ctx.lineTo(x + 5, beamY - 10)
        ctx.closePath()
        ctx.fill()
        
        // Label
        ctx.fillStyle = 'black'
        ctx.font = '12px Arial'
        ctx.textAlign = 'center'
        ctx.fillText(`${load.magnitude} kN`, x, beamY - 35)
        
      } else if (load.type === 'distributed') {
        const startX = beamStart + (load.startPosition / beamData.length) * beamLength
        const endX = beamStart + (load.endPosition / beamData.length) * beamLength
        
        // Distributed load representation
        const numArrows = Math.max(3, Math.floor((endX - startX) / 20))
        for (let i = 0; i <= numArrows; i++) {
          const x = startX + (i / numArrows) * (endX - startX)
          ctx.beginPath()
          ctx.moveTo(x, beamY - 25)
          ctx.lineTo(x, beamY)
          ctx.stroke()
          
          // Small arrow heads
          ctx.beginPath()
          ctx.moveTo(x, beamY)
          ctx.lineTo(x - 3, beamY - 6)
          ctx.lineTo(x + 3, beamY - 6)
          ctx.closePath()
          ctx.fill()
        }
        
        // Top line of distributed load
        ctx.beginPath()
        ctx.moveTo(startX, beamY - 25)
        ctx.lineTo(endX, beamY - 25)
        ctx.stroke()
        
        // Label
        ctx.fillStyle = 'black'
        ctx.font = '12px Arial'
        ctx.textAlign = 'center'
        ctx.fillText(`${load.magnitude} kN/m`, (startX + endX) / 2, beamY - 35)
        
      } else if (load.type === 'moment') {
        const x = beamStart + (load.position / beamData.length) * beamLength
        
        // Curved arrow for moment
        ctx.beginPath()
        ctx.arc(x, beamY, 15, 0, 1.5 * Math.PI)
        ctx.stroke()
        
        // Arrow head for moment
        ctx.beginPath()
        ctx.moveTo(x - 15, beamY)
        ctx.lineTo(x - 10, beamY - 5)
        ctx.lineTo(x - 10, beamY + 5)
        ctx.closePath()
        ctx.fill()
        
        // Label
        ctx.fillStyle = 'black'
        ctx.font = '12px Arial'
        ctx.textAlign = 'center'
        ctx.fillText(`${load.magnitude} kN⋅m`, x, beamY - 35)
      }
    })
    
    // Draw dimensions
    ctx.strokeStyle = '#666'
    ctx.fillStyle = '#666'
    ctx.lineWidth = 1
    ctx.font = '12px Arial'
    ctx.textAlign = 'center'
    
    // Length dimension
    ctx.beginPath()
    ctx.moveTo(beamStart, beamY + 40)
    ctx.lineTo(beamEnd, beamY + 40)
    ctx.stroke()
    
    // Dimension arrows
    ctx.beginPath()
    ctx.moveTo(beamStart, beamY + 35)
    ctx.lineTo(beamStart, beamY + 45)
    ctx.moveTo(beamEnd, beamY + 35)
    ctx.lineTo(beamEnd, beamY + 45)
    ctx.stroke()
    
    ctx.fillText(`L = ${beamData.length} m`, (beamStart + beamEnd) / 2, beamY + 55)
    
  }, [beamData, loads])

  return (
    <div>
      <h6>Beam Diagram</h6>
      <canvas
        ref={canvasRef}
        width={600}
        height={150}
        style={{ border: '1px solid #ddd', width: '100%', maxWidth: '600px' }}
      />
      
      <div className="row mt-4">
        <div className="col-lg-4 mb-3">
          <h6>Deflection Diagram</h6>
          <div style={{ height: '200px' }}>
            <Line data={deflectionData} options={chartOptions} />
          </div>
        </div>
        
        <div className="col-lg-4 mb-3">
          <h6>Bending Moment Diagram</h6>
          <div style={{ height: '200px' }}>
            <Line data={momentData} options={chartOptions} />
          </div>
        </div>
        
        <div className="col-lg-4 mb-3">
          <h6>Shear Force Diagram</h6>
          <div style={{ height: '200px' }}>
            <Line data={shearData} options={chartOptions} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default BeamDiagram
