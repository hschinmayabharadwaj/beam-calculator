# Beam Bending Calculator - React Application

A modern React-based beam bending calculator for structural engineering analysis. This application allows users to calculate beam deflection, bending moments, and shear forces for different beam configurations and loading conditions.

## Features

- **Multiple Beam Types**: Support for simply supported, cantilever, and fixed-fixed beams
- **Various Load Types**: Point loads, distributed loads, and applied moments
- **Real-time Calculations**: Instant results as you modify beam parameters and loads
- **Visual Diagrams**: Interactive beam diagrams with shear force and bending moment charts
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Engineering Units**: Proper unit handling with metric system (kN, m, MPa)

## Technologies Used

- **React 18** - Modern React with hooks
- **Vite** - Fast build tool and development server
- **Bootstrap 5** - Responsive UI framework
- **React Bootstrap** - Bootstrap components for React
- **Chart.js** - Interactive charts for engineering diagrams
- **React Chart.js 2** - React wrapper for Chart.js

## Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn package manager

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

### Building for Production

```bash
npm run build
```

## Usage

1. **Set Beam Properties**: Enter beam length, elastic modulus, moment of inertia, and support type
2. **Add Loads**: Use the load input form to add point loads, distributed loads, or moments
3. **Calculate**: Click the calculate button to perform the analysis
4. **View Results**: Review the maximum values, critical locations, and detailed analysis
5. **Visualize**: Examine the beam diagram and force/moment charts

## Engineering Calculations

The application performs structural analysis calculations including:

- **Deflection Analysis**: Using elastic beam theory
- **Moment Calculations**: Based on equilibrium and superposition
- **Shear Force Analysis**: From load and reaction force distributions
- **Stress Calculations**: Simple beam theory for maximum stress
- **Support Reactions**: Calculated from equilibrium equations

## Project Structure

```
src/
├── components/
│   ├── BeamCalculator.jsx    # Main calculator component
│   ├── LoadInput.jsx         # Load input form
│   ├── ResultsDisplay.jsx    # Results and data tables
│   └── BeamDiagram.jsx       # Visual diagrams and charts
├── utils/
│   └── beamCalculations.js   # Engineering calculation functions
├── App.jsx                   # Main application component
├── App.css                   # Custom styles
└── main.jsx                  # Application entry point
```

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## Engineering Notes

This calculator is designed for educational and preliminary analysis purposes. For critical structural design, always consult with a qualified structural engineer and follow applicable building codes and standards.

### Limitations

- Simplified calculation methods for complex loading
- Linear elastic analysis only
- Assumes homogeneous beam materials
- Limited to 2D analysis

## License

This project is open source and available under the MIT License.

## Support

For questions or issues, please open an issue on the GitHub repository.+ Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
