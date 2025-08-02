import { Card, Row, Col, Table } from 'react-bootstrap'
import BeamDiagram from './BeamDiagram'

const ResultsDisplay = ({ results, beamData, loads }) => {
  const formatNumber = (num) => {
    if (Math.abs(num) < 0.001) return '0.000'
    return num.toFixed(3)
  }

  return (
    <Card>
      <Card.Header>
        <h5 className="mb-0">Calculation Results</h5>
      </Card.Header>
      <Card.Body>
        <Row>
          <Col lg={6}>
            <h6>Maximum Values</h6>
            <Table striped bordered size="sm">
              <tbody>
                <tr>
                  <td><strong>Max Deflection</strong></td>
                  <td>{formatNumber(results.maxDeflection)} mm</td>
                </tr>
                <tr>
                  <td><strong>Max Moment</strong></td>
                  <td>{formatNumber(results.maxMoment)} kN⋅m</td>
                </tr>
                <tr>
                  <td><strong>Max Shear</strong></td>
                  <td>{formatNumber(results.maxShear)} kN</td>
                </tr>
                <tr>
                  <td><strong>Max Stress</strong></td>
                  <td>{formatNumber(results.maxStress)} MPa</td>
                </tr>
              </tbody>
            </Table>
          </Col>
          
          <Col lg={6}>
            <h6>Critical Locations</h6>
            <Table striped bordered size="sm">
              <tbody>
                <tr>
                  <td><strong>Max Deflection at</strong></td>
                  <td>{formatNumber(results.maxDeflectionLocation)} m</td>
                </tr>
                <tr>
                  <td><strong>Max Moment at</strong></td>
                  <td>{formatNumber(results.maxMomentLocation)} m</td>
                </tr>
                <tr>
                  <td><strong>Max Shear at</strong></td>
                  <td>{formatNumber(results.maxShearLocation)} m</td>
                </tr>
                <tr>
                  <td><strong>Support Reactions</strong></td>
                  <td>
                    R₁: {formatNumber(results.reaction1)} kN<br/>
                    R₂: {formatNumber(results.reaction2)} kN
                  </td>
                </tr>
              </tbody>
            </Table>
          </Col>
        </Row>

        <hr />

        <Row>
          <Col>
            <BeamDiagram 
              beamData={beamData} 
              loads={loads} 
              results={results}
            />
          </Col>
        </Row>

        <Row className="mt-4">
          <Col>
            <h6>Detailed Analysis Points</h6>
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              <Table striped bordered size="sm">
                <thead>
                  <tr>
                    <th>Position (m)</th>
                    <th>Deflection (mm)</th>
                    <th>Moment (kN⋅m)</th>
                    <th>Shear (kN)</th>
                  </tr>
                </thead>
                <tbody>
                  {results.points?.map((point, index) => (
                    <tr key={index}>
                      <td>{formatNumber(point.x)}</td>
                      <td>{formatNumber(point.deflection)}</td>
                      <td>{formatNumber(point.moment)}</td>
                      <td>{formatNumber(point.shear)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  )
}

export default ResultsDisplay
