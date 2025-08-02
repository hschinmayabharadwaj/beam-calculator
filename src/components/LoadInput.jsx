import { useState } from 'react'
import { Card, Form, Button, Row, Col } from 'react-bootstrap'

const LoadInput = ({ onAddLoad, beamLength }) => {
  const [loadType, setLoadType] = useState('point')
  const [magnitude, setMagnitude] = useState('')
  const [position, setPosition] = useState('')
  const [startPosition, setStartPosition] = useState('')
  const [endPosition, setEndPosition] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const load = {
      type: loadType,
      magnitude: parseFloat(magnitude)
    }

    if (loadType === 'point' || loadType === 'moment') {
      load.position = parseFloat(position)
      
      if (load.position < 0 || load.position > beamLength) {
        alert(`Position must be between 0 and ${beamLength} m`)
        return
      }
    } else if (loadType === 'distributed') {
      load.startPosition = parseFloat(startPosition)
      load.endPosition = parseFloat(endPosition)
      
      if (load.startPosition < 0 || load.endPosition > beamLength || load.startPosition >= load.endPosition) {
        alert('Invalid distributed load positions')
        return
      }
    }

    if (isNaN(load.magnitude) || load.magnitude === 0) {
      alert('Please enter a valid magnitude')
      return
    }

    onAddLoad(load)
    
    // Reset form
    setMagnitude('')
    setPosition('')
    setStartPosition('')
    setEndPosition('')
  }

  return (
    <Card>
      <Card.Header>
        <h5 className="mb-0">Add Load</h5>
      </Card.Header>
      <Card.Body>
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>Load Type</Form.Label>
            <Form.Select value={loadType} onChange={(e) => setLoadType(e.target.value)}>
              <option value="point">Point Load</option>
              <option value="distributed">Distributed Load</option>
              <option value="moment">Moment</option>
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>
              Magnitude ({loadType === 'distributed' ? 'kN/m' : loadType === 'moment' ? 'kN⋅m' : 'kN'})
            </Form.Label>
            <Form.Control
              type="number"
              step="0.1"
              value={magnitude}
              onChange={(e) => setMagnitude(e.target.value)}
              placeholder="Enter magnitude"
              required
            />
          </Form.Group>

          {(loadType === 'point' || loadType === 'moment') && (
            <Form.Group className="mb-3">
              <Form.Label>Position (m)</Form.Label>
              <Form.Control
                type="number"
                step="0.1"
                min="0"
                max={beamLength}
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                placeholder={`0 to ${beamLength}`}
                required
              />
            </Form.Group>
          )}

          {loadType === 'distributed' && (
            <>
              <Row>
                <Col>
                  <Form.Group className="mb-3">
                    <Form.Label>Start Position (m)</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.1"
                      min="0"
                      max={beamLength}
                      value={startPosition}
                      onChange={(e) => setStartPosition(e.target.value)}
                      placeholder="Start"
                      required
                    />
                  </Form.Group>
                </Col>
                <Col>
                  <Form.Group className="mb-3">
                    <Form.Label>End Position (m)</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.1"
                      min="0"
                      max={beamLength}
                      value={endPosition}
                      onChange={(e) => setEndPosition(e.target.value)}
                      placeholder="End"
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>
            </>
          )}

          <Button type="submit" variant="success" className="w-100">
            Add Load
          </Button>
        </Form>
      </Card.Body>
    </Card>
  )
}

export default LoadInput
