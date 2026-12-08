// Orbital order is physical. Distances, angles, radii and speeds are scaled for this view.
const planets = [
  { name: 'Mercury', map: 'mercury', radius: 0.31, orbit: 2, phase: 3.55, tilt: 0.03 },
  { name: 'Venus', map: 'venus_atmosphere', radius: 0.45, orbit: 2.95, phase: 5.35, tilt: 177 },
  { name: 'Earth', longitude: 4.4, map: 'earth_daymap', radius: 0.49, orbit: 4, phase: 2.1, tilt: 23.4 },
  { name: 'Mars', map: 'mars', radius: 0.38, orbit: 5, phase: 0.38, tilt: 25 },
  { name: 'Jupiter', longitude: -0.45, map: 'jupiter', radius: 1.04, orbit: 6.45, phase: 3.04, tilt: 3 },
  { name: 'Saturn', map: 'saturn', radius: 0.83, orbit: 8.2, phase: 5.84, tilt: 27 },
  { name: 'Uranus', map: 'uranus', radius: 0.56, orbit: 9.85, phase: 4.43, tilt: 98 },
  { name: 'Neptune', map: 'neptune', radius: 0.55, orbit: 11, phase: 1.08, tilt: 28 },
];

export default planets;
