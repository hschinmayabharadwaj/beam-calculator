import { useState } from 'react'
import { Container, Row, Col, Card, Form, Button, Alert } from 'react-bootstrap'
import LoadInput from './LoadInput'
import ResultsDisplay from './ResultsDisplay'
import { calculateBeam } from '../utils/beamCalculations'

const BeamCalculator = () => {
  const [beamData, setBeamData] = useState({
    length: 10,
    elasticModulus: 200000, // MPa
    momentOfInertia: 0.001, // m^4
    supportType: 'simply-supported'
  })
  
  const [loads, setLoads] = useState([])
  const [results, setResults] = useState(null)
  const [error, setError] = useState('')

  const handleBeamDataChange = (field, value) => {
    setBeamData(prev => ({
      ...prev,
      [field]: parseFloat(value) || 0
    }))
  }

  const addLoad = (load) => {
    setLoads(prev => [...prev, { ...load, id: Date.now() }])
  }

  const removeLoad = (id) => {
    setLoads(prev => prev.filter(load => load.id !== id))
  }

  const calculate = () => {
    try {
      setError('')
      if (loads.length === 0) {
        setError('Please add at least one load to calculate')
        return
      }
      
      const calculationResults = calculateBeam(beamData, loads)
      setResults(calculationResults)
    } catch (err) {
      setError(err.message)
      setResults(null)
    }
  }

  const clearAll = () => {
    setLoads([])
    setResults(null)
    setError('')
  }

  return (
    <Container>
      <Row>
        <Col lg={12}>
          <h1 className="text-center mb-4">Beam Bending Calculator</h1>
        </Col>
      </Row>

      {error && (
        <Row>
          <Col>
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          </Col>
        </Row>
      )}

      <Row>
        <Col lg={4}>
          <Card className="mb-4">
            <Card.Header>
              <h5 className="mb-0">Beam Properties</h5>
            </Card.Header>
            <Card.Body>
              <Form>
                <Form.Group className="mb-3">
                  <Form.Label>Length (m)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.1"
                    value={beamData.length}
                    onChange={(e) => handleBeamDataChange('length', e.target.value)}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Elastic Modulus (MPa)</Form.Label>
                  <Form.Control
                    type="number"
                    step="1000"
                    value={beamData.elasticModulus}
                    onChange={(e) => handleBeamDataChange('elasticModulus', e.target.value)}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Moment of Inertia (m⁴)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.0001"
                    value={beamData.momentOfInertia}
                    onChange={(e) => handleBeamDataChange('momentOfInertia', e.target.value)}
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Support Type</Form.Label>
                  <Form.Select
                    value={beamData.supportType}
                    onChange={(e) => handleBeamDataChange('supportType', e.target.value)}
                  >
                    <option value="simply-supported">Simply Supported</option>
                    <option value="cantilever">Cantilever</option>
                    <option value="fixed-fixed">Fixed-Fixed</option>
                  </Form.Select>
                </Form.Group>
              </Form>
            </Card.Body>
          </Card>

          <LoadInput onAddLoad={addLoad} beamLength={beamData.length} />
        </Col>

        <Col lg={8}>
          <Card className="mb-4">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Applied Loads</h5>
              <Button variant="outline-danger" size="sm" onClick={clearAll}>
                Clear All
              </Button>
            </Card.Header>
            <Card.Body>
              {loads.length === 0 ? (
                <p className="text-muted">No loads applied yet. Add loads using the form on the left.</p>
              ) : (
                <div>
                  {loads.map((load) => (
                    <div key={load.id} className="d-flex justify-content-between align-items-center mb-2 p-2 border rounded">
                      <span>
                        {load.type === 'point' && `Point Load: ${load.magnitude} kN at ${load.position} m`}
                        {load.type === 'distributed' && `Distributed Load: ${load.magnitude} kN/m from ${load.startPosition} m to ${load.endPosition} m`}
                        {load.type === 'moment' && `Moment: ${load.magnitude} kN⋅m at ${load.position} m`}
                      </span>
                      <Button variant="outline-danger" size="sm" onClick={() => removeLoad(load.id)}>
                        Remove
                      </Button>
                    </div>
                  ))}
                  
                  <div className="mt-3">
                    <Button variant="primary" onClick={calculate} className="me-2">
                      Calculate
                    </Button>
                  </div>
                </div>
              )}
            </Card.Body>
          </Card>

          {results && <ResultsDisplay results={results} beamData={beamData} loads={loads} />}
        </Col>
      </Row>
    </Container>
  )
}

export default BeamCalculator
