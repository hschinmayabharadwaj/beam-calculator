// Beam calculation utilities

export const calculateBeam = (beamData, loads) => {
  const { length, elasticModulus, momentOfInertia, supportType } = beamData
  const EI = elasticModulus * momentOfInertia * 1e6 // Convert to N⋅m²
  
  // Number of analysis points
  const numPoints = 101
  const dx = length / (numPoints - 1)
  
  // Initialize arrays for results
  const points = []
  const reactions = calculateReactions(beamData, loads)
  
  let maxDeflection = 0
  let maxMoment = 0
  let maxShear = 0
  let maxDeflectionLocation = 0
  let maxMomentLocation = 0
  let maxShearLocation = 0
  
  // Calculate values at each point
  for (let i = 0; i < numPoints; i++) {
    const x = i * dx
    
    const shear = calculateShearAt(x, beamData, loads, reactions)
    const moment = calculateMomentAt(x, beamData, loads, reactions)
    const deflection = calculateDeflectionAt(x, beamData, loads, reactions, EI)
    
    points.push({
      x,
      shear,
      moment,
      deflection: deflection * 1000 // Convert to mm
    })
    
    // Track maximum values
    if (Math.abs(deflection * 1000) > Math.abs(maxDeflection)) {
      maxDeflection = deflection * 1000
      maxDeflectionLocation = x
    }
    
    if (Math.abs(moment) > Math.abs(maxMoment)) {
      maxMoment = moment
      maxMomentLocation = x
    }
    
    if (Math.abs(shear) > Math.abs(maxShear)) {
      maxShear = shear
      maxShearLocation = x
    }
  }
  
  // Calculate maximum stress (simple beam theory)
  const sectionHeight = Math.pow(momentOfInertia * 12, 1/3) // Assuming rectangular section
  const maxStress = Math.abs(maxMoment) * (sectionHeight / 2) / momentOfInertia / 1e6 // Convert to MPa
  
  return {
    points,
    maxDeflection,
    maxMoment,
    maxShear,
    maxStress,
    maxDeflectionLocation,
    maxMomentLocation,
    maxShearLocation,
    reaction1: reactions.R1,
    reaction2: reactions.R2,
    moment1: reactions.M1 || 0,
    moment2: reactions.M2 || 0
  }
}

const calculateReactions = (beamData, loads) => {
  const { length, supportType } = beamData
  let R1 = 0, R2 = 0, M1 = 0, M2 = 0
  
  if (supportType === 'simply-supported') {
    // Sum of moments about left support = 0
    let momentSum = 0
    let forceSum = 0
    
    loads.forEach(load => {
      if (load.type === 'point') {
        momentSum += load.magnitude * load.position
        forceSum += load.magnitude
      } else if (load.type === 'distributed') {
        const loadLength = load.endPosition - load.startPosition
        const totalLoad = load.magnitude * loadLength
        const centroid = load.startPosition + loadLength / 2
        momentSum += totalLoad * centroid
        forceSum += totalLoad
      } else if (load.type === 'moment') {
        momentSum += load.magnitude
      }
    })
    
    R2 = momentSum / length
    R1 = forceSum - R2
    
  } else if (supportType === 'cantilever') {
    // Fixed at left end
    R1 = 0
    M1 = 0
    
    loads.forEach(load => {
      if (load.type === 'point') {
        R1 += load.magnitude
        M1 += load.magnitude * load.position
      } else if (load.type === 'distributed') {
        const loadLength = load.endPosition - load.startPosition
        const totalLoad = load.magnitude * loadLength
        const centroid = load.startPosition + loadLength / 2
        R1 += totalLoad
        M1 += totalLoad * centroid
      } else if (load.type === 'moment') {
        M1 += load.magnitude
      }
    })
    
  } else if (supportType === 'fixed-fixed') {
    // Fixed at both ends - simplified calculation
    let totalLoad = 0
    let momentSum = 0
    
    loads.forEach(load => {
      if (load.type === 'point') {
        totalLoad += load.magnitude
        momentSum += load.magnitude * load.position
      } else if (load.type === 'distributed') {
        const loadLength = load.endPosition - load.startPosition
        const loadTotal = load.magnitude * loadLength
        const centroid = load.startPosition + loadLength / 2
        totalLoad += loadTotal
        momentSum += loadTotal * centroid
      }
    })
    
    R1 = totalLoad / 2
    R2 = totalLoad / 2
    M1 = totalLoad * length / 12
    M2 = -totalLoad * length / 12
  }
  
  return { R1, R2, M1, M2 }
}

const calculateShearAt = (x, beamData, loads, reactions) => {
  const { supportType } = beamData
  let shear = 0
  
  // Add reaction forces
  if (supportType === 'simply-supported') {
    if (x >= 0) shear += reactions.R1
  } else if (supportType === 'cantilever') {
    if (x >= 0) shear += reactions.R1
  } else if (supportType === 'fixed-fixed') {
    if (x >= 0) shear += reactions.R1
  }
  
  // Subtract applied loads
  loads.forEach(load => {
    if (load.type === 'point' && x >= load.position) {
      shear -= load.magnitude
    } else if (load.type === 'distributed') {
      if (x >= load.startPosition) {
        const endPos = Math.min(x, load.endPosition)
        const loadLength = endPos - load.startPosition
        shear -= load.magnitude * loadLength
      }
    }
  })
  
  // Add right reaction for simply supported
  if (supportType === 'simply-supported' && x >= beamData.length) {
    shear += reactions.R2
  }
  
  return shear
}

const calculateMomentAt = (x, beamData, loads, reactions) => {
  const { length, supportType } = beamData
  let moment = 0
  
  // Add reaction moment
  if (supportType === 'cantilever' || supportType === 'fixed-fixed') {
    moment += reactions.M1
  }
  
  // Add moment from reaction forces
  if (supportType === 'simply-supported' || supportType === 'cantilever' || supportType === 'fixed-fixed') {
    if (x >= 0) moment += reactions.R1 * x
  }
  
  // Subtract moments from applied loads
  loads.forEach(load => {
    if (load.type === 'point' && x >= load.position) {
      moment -= load.magnitude * (x - load.position)
    } else if (load.type === 'distributed') {
      if (x >= load.startPosition) {
        const endPos = Math.min(x, load.endPosition)
        const loadLength = endPos - load.startPosition
        const centroidDistance = x - (load.startPosition + loadLength / 2)
        moment -= load.magnitude * loadLength * centroidDistance
      }
    } else if (load.type === 'moment' && x >= load.position) {
      moment -= load.magnitude
    }
  })
  
  // Add moment from right reaction for simply supported
  if (supportType === 'simply-supported' && x >= length) {
    moment += reactions.R2 * (x - length)
  }
  
  return moment
}

const calculateDeflectionAt = (x, beamData, loads, reactions, EI) => {
  const { length, supportType } = beamData
  
  // Simplified deflection calculation using moment-area method
  // This is an approximation for educational purposes
  
  if (supportType === 'simply-supported') {
    // For simply supported beam with point load at center (approximation)
    const totalLoad = loads.reduce((sum, load) => {
      if (load.type === 'point') return sum + load.magnitude
      if (load.type === 'distributed') return sum + load.magnitude * (load.endPosition - load.startPosition)
      return sum
    }, 0)
    
    const a = length / 2 // Assume load at center for approximation
    const P = totalLoad * 1000 // Convert to N
    
    if (x <= a) {
      return -(P * x * (length * length - x * x - a * a)) / (6 * EI * length)
    } else {
      return -(P * a * (2 * length * x - x * x - a * a)) / (6 * EI * length)
    }
    
  } else if (supportType === 'cantilever') {
    // For cantilever beam
    const totalLoad = loads.reduce((sum, load) => {
      if (load.type === 'point') return sum + load.magnitude
      if (load.type === 'distributed') return sum + load.magnitude * (load.endPosition - load.startPosition)
      return sum
    }, 0)
    
    const P = totalLoad * 1000 // Convert to N
    const a = length // Assume load at free end for approximation
    
    if (x <= a) {
      return -(P * x * x * (3 * a - x)) / (6 * EI)
    } else {
      return -(P * a * a * (3 * x - a)) / (6 * EI)
    }
  }
  
  return 0 // Default for unsupported cases
}
